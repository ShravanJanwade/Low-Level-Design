import type { UmlBuilderTask } from '../types';

const drill: UmlBuilderTask = {
  id: 'drill-parking-lot',
  title: 'A parking lot',
  prompt:
    'A parking lot has several floors, and each floor has numbered parking spots. A spot holds at most one vehicle at a time. Every vehicle is a car or a motorcycle: nobody parks a plain "vehicle". Set each class to the right kind, then draw the relationships.',
  palette: ['ParkingLot', 'Floor', 'ParkingSpot', 'Vehicle', 'Car', 'Motorcycle'],
  target: {
    classes: [
      { id: 'lot', name: 'ParkingLot', kind: 'class', x: 0, y: 2, fields: [], methods: [] },
      { id: 'floor', name: 'Floor', kind: 'class', x: 26, y: 2, fields: [], methods: [] },
      { id: 'spot', name: 'ParkingSpot', kind: 'class', x: 50, y: 2, fields: [], methods: [] },
      { id: 'vehicle', name: 'Vehicle', kind: 'abstract', x: 50, y: 20, fields: [], methods: [] },
      { id: 'car', name: 'Car', kind: 'class', x: 38, y: 38, fields: [], methods: [] },
      { id: 'moto', name: 'Motorcycle', kind: 'class', x: 60, y: 38, fields: [], methods: [] },
    ],
    relations: [
      { id: 'lot-floors', from: 'lot', to: 'floor', kind: 'composition', toMultiplicity: '1..*' },
      { id: 'floor-spots', from: 'floor', to: 'spot', kind: 'composition', toMultiplicity: '1..*' },
      { id: 'spot-vehicle', from: 'spot', to: 'vehicle', kind: 'association', toMultiplicity: '0..1', navigable: true },
      { id: 'car-vehicle', from: 'car', to: 'vehicle', kind: 'inheritance' },
      { id: 'moto-vehicle', from: 'moto', to: 'vehicle', kind: 'inheritance' },
    ],
  },
  hints: {
    'lot-floors': 'A parking lot *has* its floors: they are built with the lot and torn down with it, so this is composition.',
    'floor-spots': 'A floor *has* its spots, and a spot means nothing without its floor: composition again.',
    'spot-vehicle': 'A spot only *knows* which vehicle is parked in it. Cars come and go, so this is a plain association.',
    vehicle: 'Nobody parks a plain vehicle: it is always a car or a motorcycle, so Vehicle is an abstract class.',
  },
};

export default drill;
