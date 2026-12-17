mapboxgl.accessToken = window.mapToken;
const mapContainer = document.getElementById("map");
const center = JSON.parse(mapContainer.dataset.coordinates);

const map = new mapboxgl.Map({
    accessToken: window.mapToken,
    container: mapContainer,
    center,
    zoom: 9
});

const popup = new mapboxgl.Popup({ offset: 25 })
    .setText(`${mapContainer.dataset.title} - ${mapContainer.dataset.location}, ${mapContainer.dataset.country}`);

new mapboxgl.Marker()
    .setLngLat(center)
    .setPopup(popup)
    .addTo(map);