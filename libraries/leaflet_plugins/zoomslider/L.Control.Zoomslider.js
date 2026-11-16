/**
 * @file
 * Forked from https://github.com/kartena/Leaflet.zoomslider
 * Compatible with Leaflet v2 (global L).
 */
(function (L) {
  'use strict';

  class Knob extends L.Draggable {
    constructor(element, stepHeight, knobHeight) {
      super(element, element);
      this._element = element;

      this._stepHeight = stepHeight;
      this._knobHeight = knobHeight;

      this.on('predrag', function () {
        this._newPos.x = 0;
        this._newPos.y = this._adjust(this._newPos.y);
      }, this);
    }

    _adjust(y) {
      let value = Math.round(this._toValue(y));
      value = Math.max(0, Math.min(this._maxValue, value));
      return this._toY(value);
    }

    // y = k*v + m
    _toY(value) {
      return this._k * value + this._m;
    }

    // v = (y - m) / k
    _toValue(y) {
      return (y - this._m) / this._k;
    }

    setSteps(steps) {
      const sliderHeight = steps * this._stepHeight;
      this._maxValue = steps - 1;

      // conversion parameters
      // the conversion is just a common linear function.
      this._k = -this._stepHeight;
      this._m = sliderHeight - (this._stepHeight + this._knobHeight) / 2;
    }

    setPosition(y) {
      L.DomUtil.setPosition(this._element,
        new L.Point(0, this._adjust(y)));
    }

    setValue(v) {
      this.setPosition(this._toY(v));
    }

    getValue() {
      return this._toValue(L.DomUtil.getPosition(this._element).y);
    }
  };

  class Zoomslider extends L.Control {
    static defaultOptions = {
      position: 'topleft',
      // Height of zoom-slider.png in px
      stepHeight: 8,
      // Height of the knob div in px (including border)
      knobHeight: 6,
      styleNS: 'leaflet-control-zoomslider',
      // Same svg as Leaflet:
      zoomInIcon: '<svg width="12" height="12" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M0 6h12M6 0v12"/></svg>',
      zoomOutIcon: '<svg width="12" height="12" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M0 6h12"/></svg>',
      // Override via options:
      zoomInText: 'Zoom in',
      zoomOutText: 'Zoom out',
    }

    onAdd(map) {
      this._map = map;
      this._ui = this._createUI();
      this._knob = new Knob(this._ui.knob,
                  this.options.stepHeight,
                  this.options.knobHeight);
      map.whenReady(this._initKnob,        this)
        .whenReady(this._initEvents,      this)
        .whenReady(this._updateSize,      this)
        .whenReady(this._updateKnobValue, this)
        .whenReady(this._updateDisabled,  this);
      return this._ui.bar;
    }

    onRemove(map) {
      map.off('zoomlevelschange',         this._updateSize,      this)
        .off('zoomend zoomlevelschange', this._updateKnobValue, this)
        .off('zoomend zoomlevelschange', this._updateDisabled,  this);
    }

    _createUI() {
      const ui = {},
        ns = this.options.styleNS;

      ui.bar     = L.DomUtil.create('div', ns + ' leaflet-bar');
      ui.zoomIn  = this._createZoomBtn('in', 'top', ui.bar);
      ui.wrap    = L.DomUtil.create('div', ns + '-wrap leaflet-bar-part', ui.bar);
      ui.zoomOut = this._createZoomBtn('out', 'bottom', ui.bar);
      ui.body    = L.DomUtil.create('div', ns + '-body', ui.wrap);
      ui.knob    = L.DomUtil.create('div', ns + '-knob');

      L.DomEvent.disableClickPropagation(ui.bar);
      L.DomEvent.disableClickPropagation(ui.knob);

      return ui;
    }

    _createZoomBtn(zoomDir, end, container) {
      const classDef = this.options.styleNS + '-' + zoomDir +
          ' leaflet-bar-part' +
          ' leaflet-bar-part-' + end,
        link = L.DomUtil.create('a', classDef, container);

      link.href = '#';
      link.role = 'button';

      if (zoomDir === 'in') {
        link.innerHTML = this.options.zoomInIcon;
        link.ariaLabel = this.options.zoomInText;
        link.title = this.options.zoomInText;
      }
      else {
        link.innerHTML = this.options.zoomOutIcon;
        link.ariaLabel = this.options.zoomOutText;
        link.title = this.options.zoomOutText;
      }

      L.DomEvent.on(link, 'click', L.DomEvent.preventDefault);

      return link;
    }

    _initKnob() {
      this._knob.enable();
      this._ui.body.appendChild(this._ui.knob);
    }

    _initEvents() {
      this._map
        .on('zoomlevelschange',         this._updateSize,      this)
        .on('zoomend zoomlevelschange', this._updateKnobValue, this)
        .on('zoomend zoomlevelschange', this._updateDisabled,  this);

      L.DomEvent.on(this._ui.body,    'click', this._onSliderClick, this);
      L.DomEvent.on(this._ui.zoomIn,  'click', this._zoomIn,        this);
      L.DomEvent.on(this._ui.zoomOut, 'click', this._zoomOut,       this);

      this._knob.on('dragend', this._updateMapZoom, this);
    }

    _onSliderClick(e) {
      let first = (e.touches && e.touches.length === 1 ? e.touches[0] : e),
        y = L.DomEvent.getPointerPosition(first, this._ui.body).y;

      this._knob.setPosition(y);
      this._updateMapZoom();
    }

    _zoomIn(e) {
      this._map.zoomIn(e.shiftKey ? 3 : 1);
    }

    _zoomOut(e) {
      this._map.zoomOut(e.shiftKey ? 3 : 1);
    }

    _zoomLevels() {
      const zoomLevels = this._map.getMaxZoom() - this._map.getMinZoom() + 1;
      return zoomLevels < Infinity ? zoomLevels : 0;
    }

    _toZoomLevel(value) {
      return value + this._map.getMinZoom();
    }

    _toValue(zoomLevel) {
      return zoomLevel - this._map.getMinZoom();
    }

    _updateSize() {
      const steps = this._zoomLevels();

      this._ui.body.style.height = this.options.stepHeight * steps + 'px';
      this._knob.setSteps(steps);
    }

    _updateMapZoom() {
      this._map.setZoom(this._toZoomLevel(this._knob.getValue()));
    }

    _updateKnobValue() {
      this._knob.setValue(this._toValue(this._map.getZoom()));
    }

    _updateDisabled() {
      const zoomLevel = this._map.getZoom(),
        className = this.options.styleNS + '-disabled';

      this._ui.zoomIn.classList.remove(className);
      this._ui.zoomOut.classList.remove(className);
      this._ui.zoomIn.removeAttribute('aria-disabled');
      this._ui.zoomOut.removeAttribute('aria-disabled');

      if (zoomLevel === this._map.getMinZoom()) {
        this._ui.zoomOut.classList.add(className);
        this._ui.zoomOut.setAttribute('aria-disabled', true);
      }
      if (zoomLevel === this._map.getMaxZoom()) {
        this._ui.zoomIn.classList.add(className);
        this._ui.zoomIn.setAttribute('aria-disabled', true);
      }
    }
  };

// This is all it takes to get v1 compat... @todo remove
if (L.version.startsWith('1.')) {
  // Otherwise no option defaults...
  Zoomslider.prototype.options = Object.create(Zoomslider.defaultOptions);
  // Mouse vs Pointer.
  Zoomslider.prototype._onSliderClick = function (e) {
    let first = (e.touches && e.touches.length === 1 ? e.touches[0] : e),
      y = L.DomEvent.getMousePosition(first, this._ui.body).y;

    this._knob.setPosition(y);
    this._updateMapZoom();
  }
}
// end v1

  L.ZoomsliderControl = Zoomslider;

})(L);
