/**
 * @file
 * Leaflet plugin to display coordinates (lat/lon) under mouseclick or tap.
 *
 * Forked from https://github.com/zimmicz/Leaflet-Coordinates-Control
 * License MIT
 * Original author Michal Zimmermann.
 * Slightly modernized and adapted to work with Leaflet v2.
 */
(function(L) {
  "use strict";

  class CoordinatesControl extends L.Control {
    // Available options to override via param object.
    static defaultOptions = {
      position: 'bottomleft',
      latitudeText: 'lat.',
      longitudeText: 'lon.',
      promptText: 'Press Ctrl+C to copy coordinates',
      closeButtonText: 'Close',
      precision: 4
    };

    onAdd(map) {
      this._latString = 0;
      this._lonString = 0;
      const className = 'leaflet-control-coordinates',
        that = this,
        container = this._container = L.DomUtil.create('div', className);
      this.visible = false;

      container.classList.add('hidden');
      L.DomEvent.disableClickPropagation(container);
      this._addText(container, map);

      const dialog = this._createPopover();
      document.body.appendChild(dialog);

      L.DomEvent.on(container, 'click', function(event) {
        const pre = dialog.querySelector('pre');
        pre.innerHTML = that._currentLat + ' ' + that._currentLon;
        dialog.showModal();

        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(pre.firstChild);
        selection.removeAllRanges();
        selection.addRange(range);
      });

      map.whenReady(function() {
        map.on('click', function(event) {
          that.setCoordinates(event);
        });
      });

      return container;
    }

    _createPopover() {
      const dialog = L.DomUtil.create('dialog', 'coord-control-popover');
      dialog.setAttribute('popover', '');
      dialog.innerHTML = '<p>' + this.options.promptText + '</p><pre></pre>';
      const div = L.DomUtil.create('div');
      const button = L.DomUtil.create('button', 'button');
      button.innerHTML = this.options.closeButtonText;
      button.addEventListener('click', function() {
        dialog.close();
      });
      div.appendChild(button);
      dialog.appendChild(div);
      return dialog;
    }

    _addText(container, context) {
      this._lat = L.DomUtil.create('span', 'leaflet-control-coordinates-lat' , container),
      this._lng = L.DomUtil.create('span', 'leaflet-control-coordinates-lng' , container);

      return container;
    }

    /**
     * @param event object
     */
    setCoordinates(obj) {
      if (!this.visible) {
        this._container.classList.remove('hidden');
      }

      if (obj.latlng) {
        const latString = obj.latlng.lat.toFixed(this.options.precision).toString();
        const lonString = obj.latlng.lng.toFixed(this.options.precision).toString();
        this._currentLat = latString;
        this._currentLon = lonString;
        L.DomUtil.get(this._lat).innerHTML = '<strong>' + this.options.latitudeText + ':</strong> ' + latString;
        L.DomUtil.get(this._lng).innerHTML = '<strong>' + this.options.longitudeText + ':</strong> ' + lonString;
      }

      // Hide after 5s.
      const container = this._container;
      if (typeof this.hideTimer !== 'undefined') {
        clearTimeout(this.hideTimer);
      }
      this.hideTimer = window.setTimeout(function() {
        container.classList.add('hidden');
      }, 5000);
    }
  }

  L.CoordinatesControl = CoordinatesControl;

})(L);
