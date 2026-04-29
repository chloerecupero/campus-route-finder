import React, { Component } from 'react';
import { Building } from './buildings';

type EditorProps = {
  buildings: Array<Building>;
  onEndPointChange: (endPoints?: [Building, Building]) => void;
};

type EditorState = {
  from?: Building;
  to?: Building;
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 600,
  color: '#64748b',
  marginBottom: '6px',
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 10px',
  borderRadius: '10px',
  border: '1px solid #cbd5e1',
  background: 'white',
  fontSize: '14px',
  color: '#0f172a',
  outline: 'none',
};

const fieldStyle: React.CSSProperties = {
  marginBottom: '14px',
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '10px',
  border: 'none',
  background: '#0f172a',
  color: 'white',
  fontSize: '14px',
  fontWeight: 600,
  cursor: 'pointer',
};

export class Editor extends Component<EditorProps, EditorState> {
  constructor(props: EditorProps) {
    super(props);

    this.state = {
      from: undefined,
      to: undefined,
    };
  }

  doHandleFromChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    const buildingName = event.target.value;
    const from = this.props.buildings.find(
      (b) => b.shortName === buildingName
    );
    this.setState({ from }, this.doCheckToAndFromClick);
  };

  doHandleToChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    const buildingName = event.target.value;
    const to = this.props.buildings.find(
      (b) => b.shortName === buildingName
    );
    this.setState({ to }, this.doCheckToAndFromClick);
  };

  doCheckToAndFromClick = (): void => {
    const from = this.state.from;
    const to = this.state.to;

    if (from && to) {
      this.props.onEndPointChange([from, to]);
    }
  };

  doHandleSwapClick = (): void => {
    const { from, to } = this.state
  
    if (from && to) {
      this.setState({ from: to, to: from })
      this.props.onEndPointChange([to, from])
    }
  }

  doHandleClearClick = (): void => {
    this.setState({ from: undefined, to: undefined });
    this.props.onEndPointChange(undefined);
  };

  renderBuildingOption = (b: Building): JSX.Element => {
    return (
      <option key={b.shortName} value={b.shortName}>
        {b.longName}
      </option>
    );
  };

  render = (): JSX.Element => {
    return (
      <div>
        <div style={fieldStyle}>
          <label style={labelStyle}>From</label>
          <select
            value={this.state.from?.shortName ?? ''}
            onChange={this.doHandleFromChange}
            style={selectStyle}
          >
            <option value="" disabled>
              Select building
            </option>
            {this.props.buildings.map(this.renderBuildingOption)}
          </select>
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>To</label>
          <select
            value={this.state.to?.shortName ?? ''}
            onChange={this.doHandleToChange}
            style={selectStyle}
          >
            <option value="" disabled>
              Select building
            </option>
            {this.props.buildings.map(this.renderBuildingOption)}
          </select>
        </div>

        <button onClick={this.doHandleClearClick} style={buttonStyle}>
          Clear route
        </button>

        <button
          onClick={this.doHandleSwapClick}
          disabled={!this.state.from || !this.state.to}
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            background: 'white',
            color: '#0f172a',
            fontSize: '14px',
            fontWeight: 600,
            cursor: this.state.from && this.state.to ? 'pointer' : 'not-allowed',
            marginTop: '8px',
          }}
        >
        Swap route
        </button>
      </div>
    );
  };
}