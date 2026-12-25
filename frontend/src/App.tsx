import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { NavBar } from './components/NavBar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthProvider';
import { LoginPage } from './pages/LoginPage';
import { NoteEditorPage } from './pages/NoteEditorPage';
import { NotesPage } from './pages/NotesPage';
import { SignupPage } from './pages/SignupPage';

/** key={id} gives each note a fresh editor, so old state never shows on another note. */
function NoteEditorRoute() {
  const { id = 'new' } = useParams();
  return <NoteEditorPage key={id} />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          {/* Public pages */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Pages that need login */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<NotesPage />} />
            <Route path="/notes/new" element={<NoteEditorRoute />} />
            <Route path="/notes/:id" element={<NoteEditorRoute />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
