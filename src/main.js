import './style.css';
import { start } from './kit.js';
import { createGame } from './game.js';

start({ slug: 'stripe-cut', sky: '#dff1d8' }, createGame);
