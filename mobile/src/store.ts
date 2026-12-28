import { loadKhata } from './data/khataRepository';
import { createStore } from './kit/data/createStore';

export const { DataProvider, useData } = createStore(loadKhata);
