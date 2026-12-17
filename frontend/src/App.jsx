import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { DataSourceProvider } from './state/DataSourceContext';
import { TaskFlowProvider } from './state/TaskFlowProvider';
import Layout from './components/Layout/Layout';
import Home from './pages/Home';
import CreateTask from './pages/CreateTask';
import Visualizer from './pages/Visualizer';
import Tasks from './pages/Tasks';
import History from './pages/History';

export default function App() {
  return (
    <DataSourceProvider>
      <TaskFlowProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/create" element={<CreateTask />} />
              <Route path="/visualizer/:structure" element={<Visualizer />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/history" element={<History />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </TaskFlowProvider>
    </DataSourceProvider>
  );
}
