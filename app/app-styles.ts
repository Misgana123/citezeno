/* The app's own stylesheets: the share designs, the app shell and sidebar
   (atelier) and the Settings dialog. Imported by the signed-in app
   (app/app/layout.tsx) and by the pages outside /app that render its parts
   (admin, billing, shared pages), so the public site doesn't download them.
   They come after globals.css, studio.css and site.css (root layout), in the
   order they always had: keep it, later rules override earlier ones. */
import './share.css';
import './atelier.css';
import './settings.css';
