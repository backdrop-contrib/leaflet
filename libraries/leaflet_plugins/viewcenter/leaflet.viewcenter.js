/**
 * @file
 * Get back to initial center/zoom from map.
 *
 * Forked from https://github.com/pwldp/leaflet.viewcenter
 * License MIT
 * Adapted to work with Leaflet v2 (global L).
 */
(function (L) {
  "use strict";

  class ViewCenterControl extends L.Control {
    static defaultOptions = {
      position: 'topleft',
      title: 'Go to center of Poland, Europe',
      forceSeparateButton: false,
      vcLatLng: [52.03, 19.27],
      vcZoom: 6,
    };

    onAdd(map) {
      let className = 'leaflet-control-view-center', container;

      if(map.zoomControl && !this.options.forceSeparateButton) {
        container = map.zoomControl._container;
      }
      else {
        container = L.DomUtil.create('div', 'leaflet-bar');
      }

      this._createButton(this.options, className, container, map);
      return container;
    }

    _createButton(options, className, container, context) {
      const svgIcon = '<svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="m0.69484 0-0.69484 0.69297 3.1922 3.1922-1.244 1.2459h3.1828v-3.1828l-1.244 1.244zm14.612 0-3.1922 3.1922-1.2459-1.244v3.1828h3.1828l-1.244-1.244 3.1922-3.1922zm-7.307 6.1228a1.8509 1.877 0 0 0-1.851 1.8772 1.8509 1.877 0 0 0 1.851 1.8772 1.8509 1.877 0 0 0 1.851-1.8772 1.8509 1.877 0 0 0-1.851-1.8772zm-6.0518 4.7462 1.244 1.244-3.1922 3.1922 0.69297 0.69297 3.1922-3.1922 1.2459 1.2459v-3.1828zm8.9209 0v3.1828l1.244-1.244 3.1922 3.1922 0.69297-0.69297-3.1922-3.1922 1.2459-1.2459z"/></svg>';
      const link = L.DomUtil.create('a', className, container);
      link.href = '#';
      link.title = options.title;
      link.role = 'button';
      link.ariaLabel = options.title;
      link.innerHTML = svgIcon;

      L.DomEvent.on(link, 'click', function(event) {
        event.preventDefault();
        event.stopPropagation();
        context.setView(options.vcLatLng, options.vcZoom);
      });
    }
  };

// v1 compatibility... Not that I need it. @todo remove
if (L.version.startsWith('1.')) {
  // Otherwise no defaults.
  ViewCenterControl.prototype.options = Object.create(ViewCenterControl.defaultOptions);
}
// end v1

  L.ViewCenterControl = ViewCenterControl;

})(L);
