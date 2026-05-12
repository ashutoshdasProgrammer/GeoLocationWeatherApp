
import { useState, useRef, useEffect } from "react";
import { Marker, useMapEvents, Popup } from "react-leaflet";

const api_key = import.meta.env.VITE_OPENWEATHER_API_KEY;

function LocationMarker() {
    // it will store the current map clicked coordinates
    const [position, setPosition] = useState(null);
    // it will store the data of the weather
    const [weatherData, setWeatherData] = useState({});
    // it will show the fetch timing of the weather data
    const [loading, setLoading] = useState(false);
    // creating a marker reference
    const markerRef = useRef(null);

    // whenever the marker changes open the marker popup automatically
    useEffect(()=>{
        if(markerRef.current){
            setTimeout(()=>{
                if(markerRef.current){
                    markerRef.current.openPopup();
                }
            }, 50)
        }
    }, [position])

    async function findWeather(latlng) {
        setLoading(true);
        try {
            const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latlng.lat}&lon=${latlng.lng}&appid=${api_key}&units=metric`)
            const data = await res.json();
            console.log(data);
            setWeatherData(data);
        }
        catch (error) {
            console.error('Weather fetch error: ', error);
            setWeatherData({error: "Failed to fetch weather"});
        }
        finally{
            setLoading(false);
        }
    }

    const map = useMapEvents({
        click(clickEvent) {
            const clickedLocation = clickEvent.latlng;
            setPosition(clickEvent.latlng);
            console.log(clickEvent.latlng);
            findWeather(clickEvent.latlng);
            map.flyTo(clickedLocation, map.getZoom());
        },
        // additional feature if user wants to find its location data
        locationfound(e) {
            setPosition(e.latlng);
            findWeather(e.latlng);
            map.flyTo(e.latlng, map.getZoom());
        },
    });


    return position === null ? null : (
        <Marker position={position} ref={markerRef}>
            <Popup>
                {/* if loading -> show loading test */}
                {/* if error then show error text */}
                {/* if no error then show the data */}
                {
                    loading ? ("Loading Weather...") : weatherData.error ? ("Error loading weather") : (
                        <>
                            <strong>Weather at this location</strong>
                            <br />
                            Temp: {weatherData.main?.temp}
                            <br />
                            Condition:{weatherData.weather?.[0]?.main}
                            <br />
                            Humidity: {weatherData.main?.humidity}%
                        </>
                    )
                }
            </Popup>
        </Marker>
    );
}

export default LocationMarker;
