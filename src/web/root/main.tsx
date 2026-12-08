import '@mantine/core/styles.css';
import { createRoot } from 'react-dom/client';
import { assertIsOperable } from '../../utils/operability/isOperable';
import { App } from '../App';
import { RootProvider } from './RootProvider';

const rootElement = document.getElementById('root');
assertIsOperable(rootElement, 'index.html defines the root element');

createRoot(rootElement).render(
  <RootProvider>
    <App />
  </RootProvider>,
);
