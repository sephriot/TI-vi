import { SeriesMarker } from 'lightweight-charts';

declare module 'lightweight-charts' {
  export interface ISeriesApi<SeriesType extends SeriesType = SeriesType> {
    setMarkers(markers: SeriesMarker[]): void;
  }
}
