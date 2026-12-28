import { renderToString } from 'react-dom/server'
import { Route, routes } from './routes.jsx'

export { routes }
export { cvs, getContent } from './data.js'
export const render = (route) => renderToString(<Route route={route} />)
