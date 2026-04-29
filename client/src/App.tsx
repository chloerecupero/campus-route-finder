import React, { Component } from 'react';
import { Building, Edge, parseBuildings } from './buildings';
import { Editor } from './Editor';
import campusMap from './img/campus_map.jpg';
import { isRecord } from './record';


// Radius of the circles drawn for each marker.
const RADIUS: number = 30;

const zoomButtonStyle: React.CSSProperties = {
  height: "34px",
  width: "34px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#0f172a",
  fontSize: "16px",
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "0 2px 6px rgba(15, 23, 42, 0.06)",
};

const resetButtonStyle: React.CSSProperties = {
  height: "34px",
  padding: "0 14px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#0f172a",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
  boxShadow: "0 2px 6px rgba(15, 23, 42, 0.06)",
};

type AppProps = {};  // no props

type AppState = {
  buildings?: Array<Building>;       // list of known buildings
  endPoints?: [Building, Building];  // end for path
  path?: Array<Edge>;                // shortest path between end points
  distance?: number;
  estimatedTimeMinutes?: number;
  zoom: number;
};

type PathResponse = {
  steps: Array<Edge>;
  distance: number;
  estimatedTimeMinutes: number;
};

/** Top-level component that displays the entire UI. */
export class App extends Component<AppProps, AppState> {
  constructor(props: AppProps) {
    super(props);

    this.state = {
      zoom: 1,
    };
  }

  componentDidMount = (): void => {
    const p = fetch('/api/buildings');
    p.then(this.doBuildingsResp)
    p.catch((ex) => this.doBuildingsError('failed to connect', ex));
  }

  render = (): JSX.Element => {
    if (!this.state.buildings) {
      return <p>Loading building information...</p>;
    } else {
      return (
        <div
          style={{
            minHeight: "100vh",
            background: "#f8fafc",
            padding: "32px",
            fontFamily:
              "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "340px 1fr",
              gap: "32px",
              alignItems: "start",
              maxWidth: "1280px",
              margin: "0 auto",
            }}
          >
            <aside
              style={{
                background: "white",
                borderRadius: "18px",
                padding: "22px",
                boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
                border: "1px solid #e5e7eb",
              }}
            >
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                UW Campus Navigation
              </p>
              <h1 style={{ margin: "6px 0 18px", fontSize: "28px" }}>
                Campus Route Finder
              </h1>
      
              <Editor
                buildings={this.state.buildings}
                onEndPointChange={this.doEndPointChange}
              />
      
              {this.renderRouteSummary()}
              {this.renderLegend()}
            </aside>
      
            <section
              style={{
                background: "white",
                borderRadius: "22px",
                padding: "14px",
                boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
                border: "1px solid #e5e7eb",
              }}
            >
              {/* Wrapper for positioning */}
              <div style={{ position: "relative" }}>

                {/* Floating zoom controls */}
                <div
                  style={{
                    position: "absolute",
                    top: "16px",
                    right: "16px",
                    zIndex: 10,
                    display: "flex",
                    gap: "8px",
                    padding: "6px",
                    borderRadius: "14px",
                    background: "rgba(255, 255, 255, 0.9)",
                    boxShadow: "0 8px 20px rgba(15, 23, 42, 0.12)",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  <button onClick={this.doZoomOut} style={zoomButtonStyle}>
                    −
                  </button>

                  <button onClick={this.doResetZoom} style={resetButtonStyle}>
                    Reset
                  </button>

                  <button onClick={this.doZoomIn} style={zoomButtonStyle}>
                    +
                  </button>
                </div>

                {/* Map */}
                <div
                  style={{
                    overflow: "hidden",
                    borderRadius: "16px",
                    cursor: "grab",
                  }}
                >
                  <svg
                    width="866"
                    height="593"
                    viewBox="0 0 4330 2964"
                    style={{
                      transform: `scale(${this.state.zoom})`,
                      transformOrigin: "center",
                      transition: "transform 0.2s ease",
                    }}
                  >
                    <image href={campusMap} width="4330" height="2964" />
                    {this.renderPath()}
                    {this.renderEndPoints()}
                  </svg>
                </div>

              </div>
            </section>
          </div>
        </div>
      );
    }
  };

  renderLegend = (): JSX.Element => {
    return (
      <div
        style={{
          marginTop: '20px',
          padding: '14px',
          borderRadius: '14px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
        }}
      >
        <p
          style={{
            margin: '0 0 10px',
            fontSize: '13px',
            color: '#64748b',
            fontWeight: 600,
          }}
        >
          Map legend
        </p>
  
        <div style={{ display: 'grid', gap: '8px', fontSize: '13px' }}>
          <div><span style={{ color: '#ef4444' }}>●</span> Start</div>
          <div><span style={{ color: '#3b82f6' }}>●</span> Destination</div>
          <div><span style={{ color: '#7c3aed' }}>━</span> Route</div>
        </div>
      </div>
    )
  }

  /** Returns SVG elements for the two end points. */
  renderEndPoints = (): Array<JSX.Element> => {
    if (!this.state.endPoints) {
      return [];
    } else {
      const [start, end] = this.state.endPoints;
      return [
          <circle cx={start.location.x} cy={start.location.y} fill={'#ef4444'} r={RADIUS}
              stroke={'white'} strokeWidth={10} key={'start'}/>,
          <circle cx={end.location.x} cy={end.location.y} fill={'#3b82f6'} r={RADIUS}
              stroke={'white'} strokeWidth={10} key={'end'}/>
        ];
    }
  };

  /** Returns SVG elements for the edges on the path. */
  renderPath = (): Array<JSX.Element> => {
    if (!this.state.path) {
      return [];
    } else {
      const elems: Array<JSX.Element> = [];
      for (const [i, e] of this.state.path.entries()) {
        elems.push(<line
          x1={e.start.x}
          y1={e.start.y}
          x2={e.end.x}
          y2={e.end.y}
          key={i}
          stroke="#7c3aed"
          strokeWidth={12}
          strokeLinecap="round"
        >
        </line>)
      }
      return elems;
    }
  };

  // Called with the response object from the /api/buildings request
  doBuildingsResp = (res: Response): void => {
    if (res.status === 200) {
      const p = res.json();
      p.then(this.doBuildingsJson)
      p.catch((ex) => this.doBuildingsError('200 response is not JSON', ex));
    } else if (res.status === 400) {
      const p = res.text()
      p.then(this.doBuildingsError);
      p.catch((ex) => this.doBuildingsError('400 response is not text', ex));
    } else {
      this.doBuildingsError(`bad status code: ${res.status}`);
    }
  };

  // Called with the JSON data from the server (200 response).
  doBuildingsJson = (data: unknown): void => {
    if (!isRecord(data))
      throw new Error(`data is not a record: ${typeof data}`);

    const buildings = parseBuildings(data.buildings);
    this.setState({buildings});
  };

  // Called with the error message from the server (400 response).
  doBuildingsError = (msg: string, ex?: unknown): void => {
    console.error(`fetch of /api/buildings failed: ${msg}`)
    if (ex instanceof Error)
      throw ex;
  };

  // doHandleResponse = (response: Response): Promise<Edge[]> =>
  // response.ok ? response.json() : Promise.reject(new Error("Failed to fetch path from server"));
  doHandleResponse = (response: Response): Promise<PathResponse> =>
  response.ok
    ? response.json()
    : Promise.reject(new Error("Failed to fetch path from server"));

  doEndPointChange = (endPoints?: [Building, Building]): void => {
    // this.setState({endPoints, path: undefined});
    this.setState({
      endPoints,
      path: undefined,
      distance: undefined,
      estimatedTimeMinutes: undefined,
    });
    if (endPoints) {
      const [start, end] = endPoints;

      fetch(`/api/shortestPath?start=${start.shortName}&end=${end.shortName}`)
        .then(this.doHandleResponse)
        .then(data =>
          this.setState({
            path: data.steps,
            distance: data.distance,
            estimatedTimeMinutes: data.estimatedTimeMinutes,
          })
        )
        .catch(error => console.error("Error fetching path: ", error))
    } else {
      console.log('show no path');
    }
  };

  doZoomIn = (): void => {
    this.setState(prev => ({ zoom: Math.min(prev.zoom + 0.1, 2) }));
  };
  
  doZoomOut = (): void => {
    this.setState(prev => ({ zoom: Math.max(prev.zoom - 0.1, 0.7) }));
  };
  
  doResetZoom = (): void => {
    this.setState({ zoom: 1 });
  };
  
  renderRouteSummary = (): JSX.Element | null => {
    if (
      this.state.distance === undefined ||
      this.state.estimatedTimeMinutes === undefined
    ) {
      return null;
    }
  
    return (
      <div
        style={{
          marginTop: "20px",
          padding: "16px",
          borderRadius: "14px",
          background: "#f1f5f9",
          border: "1px solid #e2e8f0",
        }}
      >
        <p
          style={{
            margin: "0 0 12px",
            fontSize: "13px",
            color: "#64748b",
            fontWeight: 600,
          }}
        >
          Route summary
        </p>
    
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div>
            <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
              Distance
            </p>
            <p style={{ margin: "4px 0 0", fontSize: "20px", fontWeight: 700 }}>
              {Math.round(this.state.distance)} ft
            </p>
          </div>
    
          <div>
            <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
              Walk time
            </p>
            <p style={{ margin: "4px 0 0", fontSize: "20px", fontWeight: 700 }}>
              ~{Math.ceil(this.state.estimatedTimeMinutes)} min
            </p>
          </div>
        </div>
      </div>
    );
  };
}
