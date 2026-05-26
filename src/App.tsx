import { AirportSearch } from './components/AirportSearch'
import { EvalRunner } from './components/EvalRunner'
import './index.css'

function App() {
  return (
    <div className="app-container">
      <div className="hero-section">
        <h1 className="hero-title">Where to?</h1>
        <p className="hero-subtitle">Search by city, airport, or region to begin your journey.</p>
      </div>
      <AirportSearch />
      <EvalRunner />
      <footer className="app-footer">
        <a href="https://linkedin.com/in/swapnil-amin" target="_blank" rel="noopener noreferrer">
          /swapnil-amin
        </a>
      </footer>
    </div>
  )
}

export default App
