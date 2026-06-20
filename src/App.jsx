import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const destinationData = {
  Ella: {
    alertIcon: 'thunderstorm',
    alertTitle: 'Severe Weather Warning',
    alertText: 'Heavy rainfall and localized flooding detected on the primary route to Ella via Main Line railway. Landslide risks are high.',
    impactTitle: 'Train Service Suspended',
    impactStatus: 'Delayed by 4+ hours',
    altImgA: '/tuktuk.png',
    altTitleA: 'Scenic Tuk-Tuk Route',
    altBadgeA: 'Agent Recommended',
    altMetaA: '+45 mins • $15',
    altDescA: 'Take the alternative mountain pass via local Tuk-Tuk network. Scenic views guaranteed.',
    altImgB: '/bus.png',
    altTitleB: 'Express Highway Bus',
    altBadgeB: 'Fastest',
    altMetaB: '+20 mins • $8',
    altDescB: 'Board the AC highway bus. Direct route avoiding the affected mountain passes.',
    altImgC: '/cooking_class.png',
    altTitleC: 'Indoor Cooking Class',
    altBadgeC: 'Cultural Detour',
    altMetaC: '+0 mins • $25',
    altDescC: 'Skip the route hazards entirely and enjoy a safe, delicious traditional Sri Lankan cooking masterclass.'
  },
  Kandy: {
    alertIcon: 'festival',
    alertTitle: 'Unexpected Road Closure',
    alertText: 'The main road near the Temple of the Tooth is closed due to a sudden local festival procession.',
    impactTitle: 'Traffic Gridlock',
    impactStatus: 'Delayed by 1.5 hours',
    altImgA: '/walking.jpg',
    altTitleA: 'Lake Walk Detour',
    altBadgeA: 'Agent Recommended',
    altMetaA: '+15 mins • Free',
    altDescA: 'A scenic pedestrian route around Kandy Lake, avoiding all vehicular traffic.',
    altImgB: '/tuktuk.png',
    altTitleB: 'Back-alley Tuk-Tuk',
    altBadgeB: 'Alternative',
    altMetaB: '+25 mins • $5',
    altDescB: 'Navigate through the hillside residential roads to bypass the main festival area.'
  },
  Galle: {
    alertIcon: 'waves',
    alertTitle: 'Coastal Road Flooding',
    alertText: 'High tide and recent storms have caused minor flooding on the southern coastal highway approach to Galle Fort.',
    impactTitle: 'Road Impassable',
    impactStatus: 'Delayed by 2 hours',
    altImgA: '/train.jpg',
    altTitleA: 'Inland Railway',
    altBadgeA: 'Agent Recommended',
    altMetaA: '+30 mins • $3',
    altDescA: 'Switch to the inland train route which is unaffected by coastal tides.',
    altImgB: '/bus.png',
    altTitleB: 'Inland Expressway',
    altBadgeB: 'Fastest',
    altMetaB: '+10 mins • $10',
    altDescB: 'Take the Southern Expressway bus from the previous interchange.'
  },
  Colombo: {
    alertIcon: 'construction',
    alertTitle: 'Major Construction',
    alertText: 'Unplanned utility work has blocked the main artery into Colombo 07.',
    impactTitle: 'Severe Traffic',
    impactStatus: 'Delayed by 1 hour',
    altImgA: '/taxi.jpg',
    altTitleA: 'Rideshare Detour',
    altBadgeA: 'Agent Recommended',
    altMetaA: '+10 mins • $6',
    altDescA: 'Reroute your rideshare through the parallel residential grid.',
    altImgB: '/walking.jpg',
    altTitleB: 'Park Walkway',
    altBadgeB: 'Alternative',
    altMetaB: '+20 mins • Free',
  }
};

const getMapCoords = (lat, lng) => {
  const latMin = 5.8;
  const latMax = 7.8;
  const lngMin = 79.4;
  const lngMax = 81.8;
  
  const x = ((lng - lngMin) / (lngMax - lngMin)) * 400;
  const y = 300 - (((lat - latMin) / (latMax - latMin)) * 300);
  return { x: Math.max(10, Math.min(390, x)), y: Math.max(10, Math.min(290, y)) };
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // Auth mode: 'signin' | 'signup'
  const [authMode, setAuthMode] = useState('signin');

  // Sign-up specific state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState(false);

  const [activeTab, setActiveTab] = useState('itinerary'); // 'itinerary' | 'map' | 'assistant' | 'profile'
  const [selectedOption, setSelectedOption] = useState(null); // null | 'A' | 'B'
  const [toastMessage, setToastMessage] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioPhrase, setAudioPhrase] = useState("Ivum pihum pan-thi-yata yan-na kee-yada");

  const [assistantCategory, setAssistantCategory] = useState('all');
  const [customTranslationText, setCustomTranslationText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [translatedSinhala, setTranslatedSinhala] = useState('');
  const [translatedPronunciation, setTranslatedPronunciation] = useState('');

  const [hasTrip, setHasTrip] = useState(false);
  const [hasSavedTrip, setHasSavedTrip] = useState(false);
  const [showPlanner, setShowPlanner] = useState(false);
  const [tripForm, setTripForm] = useState({
    area: 'Ella',
    budget: '',
    startTime: '',
    endTime: ''
  });
  const [tripError, setTripError] = useState('');
  const [itineraryData, setItineraryData] = useState(null);
  const [isPlanningLoading, setIsPlanningLoading] = useState(false);

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [userLocation, setUserLocation] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportData, setReportData] = useState({ type: 'Traffic', description: '' });
  const [reportSuccess, setReportSuccess] = useState('');
  const [activeHazards, setActiveHazards] = useState([]);
  const [pendingHazards, setPendingHazards] = useState([]);

  useEffect(() => {
    const fetchActiveHazards = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/hazards/active');
        if (res.ok) {
          const data = await res.json();
          setActiveHazards(data);
        }
      } catch (err) {
        console.error("Failed to fetch active hazards", err);
      }
    };
    fetchActiveHazards();
    const interval = setInterval(fetchActiveHazards, 10000); // Check every 10s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab === 'map' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error("Error getting geolocation: ", error);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'map' || !mapRef.current) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      return;
    }

    const allPlaces = [];
    if (itineraryData && itineraryData.trip) {
      itineraryData.trip.forEach(day => {
        day.places.forEach(place => {
          if (place.latitude && place.longitude) {
            allPlaces.push(place);
          }
        });
      });
    }

    let center = [7.8731, 80.7718]; // Sri Lanka center
    let zoom = 8;

    if (allPlaces.length > 0) {
      center = [allPlaces[0].latitude, allPlaces[0].longitude];
      zoom = 11;
    } else if (userLocation) {
      center = [userLocation.lat, userLocation.lng];
      zoom = 13;
    }

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView(center, zoom);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstanceRef.current);
    } else {
      mapInstanceRef.current.setView(center, zoom);
    }

    const map = mapInstanceRef.current;
    const markerGroup = L.featureGroup().addTo(map);
    const latlngs = [];

    // Add user location marker if available
    if (userLocation) {
      const userLocIcon = L.divIcon({
        className: 'user-location-pin',
        html: `<div class="pulsing-locator-dot"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userLocIcon }).addTo(markerGroup);
      
      const userPopup = `
        <div style="font-family: sans-serif; padding: 4px; text-align: center;">
          <h4 style="margin: 0 0 4px 0; color: #3b82f6; font-size: 13px;">Your Location</h4>
          <p style="margin: 0; font-size: 11px; color: #64748b;">Accuracy is subject to device GPS</p>
        </div>
      `;
      userMarker.bindPopup(userPopup);
    }

    // Add itinerary place markers
    allPlaces.forEach((place, idx) => {
      const latlng = [place.latitude, place.longitude];
      latlngs.push(latlng);

      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="
          background-color: #00897b; 
          color: white; 
          width: 24px; 
          height: 24px; 
          border-radius: 50%; 
          border: 2px solid white; 
          display: flex; 
          justify-content: center; 
          align-items: center; 
          font-weight: bold; 
          font-size: 11px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        ">${idx + 1}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker(latlng, { icon: customIcon }).addTo(markerGroup);
      
      const popupContent = `
        <div style="font-family: sans-serif; padding: 4px; max-width: 200px;">
          <h4 style="margin: 0 0 4px 0; color: #005f56; font-size: 13px;">${idx + 1}. ${place.name}</h4>
          <span style="font-size: 10px; background: #e6f2f0; color: #00897b; padding: 2px 6px; border-radius: 4px; font-weight: bold; display: inline-block; margin-bottom: 6px;">${place.type}</span>
          <p style="margin: 0; font-size: 11px; color: #475569; line-height: 1.4;">${place.description}</p>
        </div>
      `;
      marker.bindPopup(popupContent);
    });

    if (latlngs.length > 1) {
      L.polyline(latlngs, { color: '#00897b', weight: 4, opacity: 0.8 }).addTo(markerGroup);
    }

    if (markerGroup.getLayers().length > 0) {
      map.fitBounds(markerGroup.getBounds(), { padding: [40, 40] });
    }

    return () => {
      if (mapInstanceRef.current) {
        map.removeLayer(markerGroup);
      }
    };
  }, [activeTab, userLocation, hasTrip, itineraryData]);

  const loadTripFromBackend = async (token) => {
    const activeToken = token || localStorage.getItem('token');
    if (!activeToken) return;

    try {
      const response = await fetch('http://localhost:5000/api/trips', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${activeToken}`
        }
      });
      const data = await response.json();
      if (response.ok && data.tripForm && data.itineraryData) {
        setTripForm(data.tripForm);
        setItineraryData(data.itineraryData);
        setHasTrip(true);
        setHasSavedTrip(true);
      }
    } catch (err) {
      console.error("Failed to load trip from backend:", err);
    }
  };

  const saveTripToBackend = async (form, itinerary) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
      await fetch('http://localhost:5000/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ tripForm: form, itineraryData: itinerary })
      });
    } catch (err) {
      console.error("Failed to save trip to backend:", err);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadTripFromBackend();
    }
  }, [isLoggedIn]);

  const fetchItinerary = async (area, budgetVal, startTimeVal, endTimeVal) => {
    setIsPlanningLoading(true);
    setTripError('');
    try {
      const start = new Date(startTimeVal);
      const end = new Date(endTimeVal);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
      
      const budgetCategory = budgetVal < 150 ? 'low' : budgetVal < 500 ? 'medium' : 'high';
      const travelDate = startTimeVal.split('T')[0];

      const payload = {
        message: `Plan a ${diffDays} day trip to ${area}`,
        budget: budgetCategory,
        duration: `${diffDays} day`,
        date: travelDate,
        special_health_condition: "none",
        language: "English",
        travel_style: "relaxed"
      };

      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || 'Failed to fetch itinerary from planning agent');
      }

      const parsedTrip = JSON.parse(data.reply);
      setItineraryData(parsedTrip);
      setHasTrip(true);
      setHasSavedTrip(true);
      setShowPlanner(false);
      setSelectedOption(null);
      saveTripToBackend(
        { area, budget: budgetVal, startTime: startTimeVal, endTime: endTimeVal },
        parsedTrip
      );
    } catch (err) {
      console.error(err);
      setTripError(err.message || 'Error communicating with planning agent. Make sure port 8000 is active.');
    } finally {
      setIsPlanningLoading(false);
    }
  };

  const fetchRearrangeItinerary = async () => {
    setIsPlanningLoading(true);
    setTripError('');
    try {
      const budgetCategory = tripForm.budget < 150 ? 'low' : tripForm.budget < 500 ? 'medium' : 'high';
      
      const closedPlaces = tripForm.area === 'Galle' 
        ? ["Dutch Reformed Church", "Unawatuna Beach"] 
        : ["Galle Fort Market"]; 
      const reason = tripForm.area === 'Galle'
        ? "Dutch Reformed Church closed for renovation; Unawatuna Beach closed due to heavy flooding"
        : "Unexpected local hazard reported.";

      const payload = {
        previous_plan: itineraryData,
        closed_places: closedPlaces,
        reason: reason,
        budget: budgetCategory,
        language: "English",
        travel_style: "relaxed"
      };

      const response = await fetch('http://localhost:8000/rearrange', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || 'Failed to fetch rearranged itinerary from AI agent');
      }

      const parsedTrip = JSON.parse(data.reply);
      setItineraryData(parsedTrip);
      setHasTrip(true);
      setHasSavedTrip(true);
      setShowPlanner(false);
      setSelectedOption(null);
      saveTripToBackend(
        { ...tripForm },
        parsedTrip
      );
    } catch (err) {
      console.error(err);
      setTripError(err.message || 'Error communicating with AI Replanning agent. Make sure port 8000 is active.');
    } finally {
      setIsPlanningLoading(false);
    }
  };

  const handleTripSubmit = (e) => {
    e.preventDefault();
    setTripError('');
    if (!tripForm.budget || tripForm.budget < 50) {
      setTripError('Please enter a valid budget ($50 minimum).');
      return;
    }
    if (!tripForm.startTime || !tripForm.endTime) {
      setTripError('Please select both start and end times.');
      return;
    }
    
    fetchItinerary(tripForm.area, tripForm.budget, tripForm.startTime, tripForm.endTime);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    
    if (!email || !email.includes('@')) {
      setLoginError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      setIsLoggedIn(true);
      loadTripFromBackend(data.token);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    setIsLoading(true);
    setLoginError('');
    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'rohan@algo-rhythm.lk', password: 'ceylon2026' })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Demo login failed');
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      setIsLoggedIn(true);
      loadTripFromBackend(data.token);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setSignupError('');

    if (!signupName.trim() || signupName.trim().length < 2) {
      setSignupError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!signupEmail || !signupEmail.includes('@')) {
      setSignupError('Please enter a valid email address.');
      return;
    }
    if (!signupPassword || signupPassword.length < 6) {
      setSignupError('Password must be at least 6 characters.');
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setSignupError('Passwords do not match. Please try again.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: signupName, email: signupEmail, password: signupPassword })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Signup failed');
      }
      
      setSignupSuccess(true);
      setTimeout(() => {
        setSignupSuccess(false);
        setAuthMode('signin');
        setEmail(signupEmail);
        setSignupName('');
        setSignupEmail('');
        setSignupPassword('');
        setSignupConfirmPassword('');
      }, 2000);
    } catch (err) {
      setSignupError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsLoggedIn(false);
    setEmail('');
    setPassword('');
    setSelectedOption(null);
    setActiveTab('itinerary');
    setItineraryData(null);
    setHasTrip(false);
    setHasSavedTrip(false);
    setTripForm({
      area: 'Ella',
      budget: '',
      startTime: '',
      endTime: ''
    });
  };

  const handleSelectOption = (option) => {
    setSelectedOption(option);
    const activeDest = destinationData[tripForm.area] || destinationData.Ella;
    let title = "";
    if (option === 'A') title = activeDest.altTitleA;
    else if (option === 'B') title = activeDest.altTitleB;
    else if (option === 'C') title = activeDest.altTitleC;

    const text = `Itinerary updated: ${title} is now active!`;
    
    setToastMessage(text);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  const handlePlayAudio = (phraseText) => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);
    
    const textToSpeak = phraseText || audioPhrase;
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.85;
      utterance.onend = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => {
        setIsPlayingAudio(false);
      }, 2000);
    }
  };

  const handleCustomTranslate = (e) => {
    e.preventDefault();
    if (!customTranslationText.trim()) return;
    
    // Quick mock translation dictionary for travel queries
    const textLower = customTranslationText.toLowerCase();
    if (textLower.includes('train') || textLower.includes('rail')) {
      setTranslatedText("When is the next train?");
      setTranslatedSinhala("ඊළඟ කෝච්චිය කීයටද?");
      setTranslatedPronunciation("Ee-laga kooch-chiya kee-yatada?");
    } else if (textLower.includes('water') || textLower.includes('drink')) {
      setTranslatedText("I need some water.");
      setTranslatedSinhala("මට වතුර ටිකක් ඕනේ.");
      setTranslatedPronunciation("Mata wathura tikak oone.");
    } else if (textLower.includes('hotel') || textLower.includes('room')) {
      setTranslatedText("Where is the hotel?");
      setTranslatedSinhala("හෝටලය කොහේද තියෙන්නේ?");
      setTranslatedPronunciation("Hootale koheda thiyenne?");
    } else if (textLower.includes('thank')) {
      setTranslatedText("Thank you very much.");
      setTranslatedSinhala("බොහොම ස්තූතියි.");
      setTranslatedPronunciation("Bohoma sthoothi.");
    } else {
      setTranslatedText(customTranslationText);
      setTranslatedSinhala("කරුණාකර මට උදව් කරන්න.");
      setTranslatedPronunciation("Karuna-kara mata udawu karanna.");
    }
  };

  // Quick translation presets
  const presets = [
    { id: 1, category: 'transit', english: "How much to Ella station?", sinhala: "ඇල්ල ස්ටේෂන් එකට කීයද?", pronunciation: "Ella station ekata keeyada?", display: "Ella Transit query" },
    { id: 2, category: 'dining', english: "Is this spicy?", sinhala: "මේක සැරද?", pronunciation: "Meeka sarada?", display: "Check spice levels" },
    { id: 3, category: 'emergency', english: "Please help me.", sinhala: "කරුණාකර මට උදව් කරන්න.", pronunciation: "Karunakarala mata udaw karanna.", display: "Request Assistance" },
  ];

  // Render Sign In / Sign Up pages
  if (!isLoggedIn) {

    // ── SIGN IN PAGE ──
    if (authMode === 'signin') {
      return (
        <div className="auth-page">
          {/* Left: hero image panel */}
          <div className="auth-image-col">
            <img src="/sri_lanka_hero.png" alt="Sri Lanka scenery" className="auth-hero-img" />
            <div className="auth-image-overlay">
              <div className="auth-image-brand">
                <span className="material-icons">explore</span>
                <span>RoamRadar</span>
              </div>
              <div className="auth-image-quote">
                <span className="material-icons auth-quote-icon">format_quote</span>
                <p>"The world is a book, and those who do not travel read only one page."</p>
                <span className="auth-quote-attr">— Saint Augustine</span>
              </div>
              <div className="auth-image-features">
                <div className="auth-feature-pill">
                  <span className="material-icons">thunderstorm</span>
                  Real-Time Alerts
                </div>
                <div className="auth-feature-pill">
                  <span className="material-icons">alt_route</span>
                  Smart Replanning
                </div>
                <div className="auth-feature-pill">
                  <span className="material-icons">g_translate</span>
                  Sinhala Assistant
                </div>
              </div>
            </div>
          </div>

          {/* Right: sign in form */}
          <div className="auth-form-col">
            <div className="auth-form-wrap">
              {/* Logo */}
              <div className="auth-logo-block">
                <div className="auth-logo-icon">
                  <span className="material-icons">explore</span>
                </div>
                <span className="auth-logo-text">RoamRadar</span>
              </div>

              <h1 className="auth-form-title">Welcome back</h1>
              <p className="auth-form-sub">Sign in to continue your journey</p>

              <form className="auth-form" onSubmit={handleLoginSubmit}>
                <div className="auth-input-group">
                  <label htmlFor="email">Email Address</label>
                  <div className="auth-input-wrap">
                    <span className="material-icons auth-input-icon">mail_outline</span>
                    <input
                      id="email"
                      type="email"
                      placeholder="rohan@algo-rhythm.lk"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label htmlFor="password">Password</label>
                  <div className="auth-input-wrap">
                    <span className="material-icons auth-input-icon">lock_outline</span>
                    <input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {loginError && <div className="auth-error">{loginError}</div>}

                <button type="submit" className="auth-submit-btn" disabled={isLoading}>
                  {isLoading ? (
                    <><span className="auth-spinner"></span> Connecting...</>
                  ) : (
                    <><span className="material-icons">login</span> Sign In</>
                  )}
                </button>
              </form>

              <div className="auth-admin-note-inline">
                <span className="material-icons">admin_panel_settings</span>
                <span className="auth-admin-text-inline">
                  admin: <code onClick={() => setEmail('rohan@algo-rhythm.lk')} title="Click to use">rohan@algo-rhythm.lk</code> / <code onClick={() => setPassword('ceylon2026')} title="Click to use">ceylon2026</code>
                </span>
                <button
                  type="button"
                  className="auth-admin-autofill-inline-btn"
                  onClick={() => {
                    setEmail('rohan@algo-rhythm.lk');
                    setPassword('ceylon2026');
                  }}
                >
                  auto-fill
                </button>
              </div>

              <p className="auth-switch">
                Don't have an account?{' '}
                <button
                  className="auth-switch-btn"
                  onClick={() => { setAuthMode('signup'); setLoginError(''); }}
                >
                  Create one free →
                </button>
              </p>

              <p className="auth-footer-note">Team Algo-Rhythm • PathFinder Ceylon • Agentrix 2026</p>
            </div>
          </div>
        </div>
      );
    }

    // ── SIGN UP PAGE ──
    return (
      <div className="auth-page">
        {/* Left: waterfall image panel */}
        <div className="auth-image-col auth-image-col--signup">
          <img src="/waterfall.png" alt="Sri Lanka waterfall" className="auth-hero-img" />
          <div className="auth-image-overlay">
            <div className="auth-image-brand">
              <span className="material-icons">explore</span>
              <span>RoamRadar</span>
            </div>
            <div className="auth-image-quote">
              <span className="material-icons auth-quote-icon">format_quote</span>
              <p>"Travel makes one modest. You see what a tiny place you occupy in the world."</p>
              <span className="auth-quote-attr">— Gustave Flaubert</span>
            </div>
            <div className="auth-image-features">
              <div className="auth-feature-pill">
                <span className="material-icons">map</span>
                Live Travel Map
              </div>
              <div className="auth-feature-pill">
                <span className="material-icons">event_note</span>
                Smart Itinerary
              </div>
              <div className="auth-feature-pill">
                <span className="material-icons">auto_awesome</span>
                AI-Powered
              </div>
            </div>
          </div>
        </div>

        {/* Right: sign up form */}
        <div className="auth-form-col">
          <div className="auth-form-wrap">
            {/* Logo */}
            <div className="auth-logo-block">
              <div className="auth-logo-icon">
                <span className="material-icons">explore</span>
              </div>
              <span className="auth-logo-text">RoamRadar</span>
            </div>

            <h1 className="auth-form-title">Create your account</h1>
            <p className="auth-form-sub">Start exploring Sri Lanka smarter</p>

            {signupSuccess ? (
              <div className="auth-success-box">
                <span className="material-icons">check_circle</span>
                <h3>Account Created!</h3>
                <p>Welcome aboard, {signupName}! Redirecting to sign in...</p>
              </div>
            ) : (
              <form className="auth-form" onSubmit={handleSignupSubmit}>
                <div className="auth-input-group">
                  <label htmlFor="signup-name">Full Name</label>
                  <div className="auth-input-wrap">
                    <span className="material-icons auth-input-icon">person_outline</span>
                    <input
                      id="signup-name"
                      type="text"
                      placeholder="e.g. Rohan Fernando"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label htmlFor="signup-email">Email Address</label>
                  <div className="auth-input-wrap">
                    <span className="material-icons auth-input-icon">mail_outline</span>
                    <input
                      id="signup-email"
                      type="email"
                      placeholder="e.g. rohan@algo-rhythm.lk"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="auth-row-two">
                  <div className="auth-input-group">
                    <label htmlFor="signup-password">Password</label>
                    <div className="auth-input-wrap">
                      <span className="material-icons auth-input-icon">lock_outline</span>
                      <input
                        id="signup-password"
                        type="password"
                        placeholder="Min. 6 characters"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="auth-input-group">
                    <label htmlFor="signup-confirm">Confirm Password</label>
                    <div className="auth-input-wrap">
                      <span className="material-icons auth-input-icon">lock_outline</span>
                      <input
                        id="signup-confirm"
                        type="password"
                        placeholder="Re-enter password"
                        value={signupConfirmPassword}
                        onChange={(e) => setSignupConfirmPassword(e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>

                {signupError && <div className="auth-error">{signupError}</div>}

                <p className="auth-terms">
                  By creating an account you agree to our{' '}
                  <span className="auth-terms-link">Terms of Service</span> and{' '}
                  <span className="auth-terms-link">Privacy Policy</span>.
                </p>

                <button type="submit" className="auth-submit-btn auth-submit-btn--signup" disabled={isLoading}>
                  {isLoading ? (
                    <><span className="auth-spinner"></span> Creating Account...</>
                  ) : (
                    <><span className="material-icons">person_add</span> Create Account</>
                  )}
                </button>
              </form>
            )}

            <p className="auth-switch">
              Already have an account?{' '}
              <button
                className="auth-switch-btn"
                onClick={() => { setAuthMode('signin'); setSignupError(''); }}
              >
                Sign in here →
              </button>
            </p>

            <p className="auth-footer-note">Team Algo-Rhythm • PathFinder Ceylon • Agentrix 2026</p>
          </div>
        </div>
      </div>
    );
  }

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    const payload = {
      ...reportData,
      location: userLocation ? `Lat: ${userLocation.lat.toFixed(4)}, Lng: ${userLocation.lng.toFixed(4)}` : 'Location Unavailable',
    };
    
    try {
      const res = await fetch('http://localhost:5000/api/hazards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error('Failed to submit report');
      
      setReportSuccess('Report submitted successfully! It is pending admin approval.');
      setTimeout(() => {
        setReportSuccess('');
        setShowReportModal(false);
        setReportData({ type: 'Traffic', description: '' });
      }, 3000);
    } catch (err) {
      console.error(err);
      setReportSuccess('Error submitting report.');
    }
  };

  const fetchPendingHazards = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch('http://localhost:5000/api/hazards/pending', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setPendingHazards(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch pending hazards", err);
    }
  };

  const handleHazardAction = async (id, action) => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`http://localhost:5000/api/hazards/${id}/${action}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchPendingHazards();
    } catch (err) {
      console.error(`Failed to ${action} hazard`, err);
    }
  };

  return (
    <div className="app-container">
      {/* Header (TopAppBar) */}
      <header className="top-app-bar">
        <div className="top-bar-title">
          <span className="material-icons">explore</span>
          <span>RoamRadar</span>
        </div>

        {/* Desktop Header Navigation */}
        <nav className="top-bar-nav">
          <button 
            className={`top-nav-item ${activeTab === 'itinerary' && !showPlanner ? 'active' : ''}`}
            onClick={() => { setActiveTab('itinerary'); setShowPlanner(false); }}
          >
            <span className="material-icons">event_note</span>
            <span>Itinerary</span>
          </button>
          <button 
            className={`top-nav-item ${activeTab === 'map' && !showPlanner ? 'active' : ''}`}
            onClick={() => { setActiveTab('map'); setShowPlanner(false); }}
          >
            <span className="material-icons">map</span>
            <span>Live Map</span>
          </button>
          <button 
            className={`top-nav-item ${activeTab === 'assistant' && !showPlanner ? 'active' : ''}`}
            onClick={() => { setActiveTab('assistant'); setShowPlanner(false); }}
          >
            <span className="material-icons">translate</span>
            <span>Assistant</span>
          </button>
          {user?.isAdmin && (
            <button 
              className={`top-nav-item ${activeTab === 'admin' && !showPlanner ? 'active' : ''}`}
              onClick={() => { setActiveTab('admin'); setShowPlanner(false); fetchPendingHazards(); }}
            >
              <span className="material-icons">admin_panel_settings</span>
              <span>Admin Panel</span>
            </button>
          )}
          <button 
            className={`top-nav-item ${activeTab === 'profile' && !showPlanner ? 'active' : ''}`}
            onClick={() => { setActiveTab('profile'); setShowPlanner(false); }}
          >
            <span className="material-icons">person</span>
            <span>Profile</span>
          </button>
        </nav>

        <div className="header-right-group">
          <button 
            className="plan-trip-header-btn"
            onClick={() => { setActiveTab('itinerary'); setShowPlanner(true); }}
          >
            <span className="material-icons">add_circle</span>
            <span>{hasTrip ? 'Change Plan' : 'Plan Trip'}</span>
          </button>
          <div className="agent-active-pill">
            <span className="material-icons" style={{ fontSize: '8px', color: '#00897b' }}>fiber_manual_record</span>
            <span>AGENT ACTIVE</span>
          </div>
          <div 
            className="user-avatar" 
            title={`Logged in as ${user?.name || ''}. Click to Sign Out`} 
            onClick={handleLogout}
            style={{ cursor: 'pointer' }}
          >
            {getInitials(user?.name)}
          </div>
        </div>
      </header>

      {/* App Main Content Area */}
      <main className="app-main">
        {showPlanner ? (
          <div className="trip-form-container">
            <div className="trip-form-card">
              <div className="trip-form-header">
                <span className="material-icons trip-icon">luggage</span>
                <h2>Plan Your Ceylon Journey</h2>
                <p>Enter your travel details to generate an agentic real-time itinerary.</p>
              </div>
              
              <form onSubmit={handleTripSubmit} className="trip-form">
                <div className="trip-form-grid">
                  <div className="trip-field-group">
                    <label htmlFor="trip-area">Destination Area</label>
                    <div className="trip-input-wrap">
                      <span className="material-icons trip-input-icon">map</span>
                      <input
                        id="trip-area"
                        list="destinations-list"
                        placeholder="e.g. Ella, Sigiriya, Nuwara Eliya"
                        value={tripForm.area}
                        onChange={(e) => setTripForm({ ...tripForm, area: e.target.value })}
                        required
                      />
                      <datalist id="destinations-list">
                        <option value="Ella">Ella (Mountain & Hiking)</option>
                        <option value="Kandy">Kandy (Cultural & Lake)</option>
                        <option value="Galle">Galle (Coastal & Historic Fort)</option>
                        <option value="Colombo">Colombo (Urban & Heritage)</option>
                      </datalist>
                    </div>
                  </div>

                  <div className="trip-field-group">
                    <label htmlFor="trip-budget">Trip Budget ($ USD)</label>
                    <div className="trip-input-wrap">
                      <span className="material-icons trip-input-icon">payments</span>
                      <input
                        id="trip-budget"
                        type="number"
                        min="50"
                        placeholder="e.g. 500"
                        value={tripForm.budget}
                        onChange={(e) => setTripForm({ ...tripForm, budget: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="trip-field-group">
                    <label htmlFor="trip-start">Start Date & Time</label>
                    <div className="trip-input-wrap">
                      <span className="material-icons trip-input-icon">today</span>
                      <input
                        id="trip-start"
                        type="datetime-local"
                        value={tripForm.startTime}
                        onChange={(e) => setTripForm({ ...tripForm, startTime: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="trip-field-group">
                    <label htmlFor="trip-end">End Date & Time</label>
                    <div className="trip-input-wrap">
                      <span className="material-icons trip-input-icon">event</span>
                      <input
                        id="trip-end"
                        type="datetime-local"
                        value={tripForm.endTime}
                        onChange={(e) => setTripForm({ ...tripForm, endTime: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>

                {tripError && <div className="auth-error">{tripError}</div>}

                <div className="trip-form-actions">
                  <button type="submit" className="trip-submit-btn">
                    <span className="material-icons">auto_awesome</span> {hasTrip ? 'Update Itinerary' : 'Generate Intelligent Itinerary'}
                  </button>
                  <button 
                    type="button" 
                    className="trip-cancel-btn" 
                    onClick={() => {
                      setShowPlanner(false);
                      setTripError('');
                    }}
                  >
                    <span className="material-icons">arrow_back</span> Back to Dashboard
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          (() => {
            let activeDest = destinationData[tripForm.area] || destinationData.Ella;
            
            // Check if there are any approved active hazards for the current trip area
            // We do a simple string match against the area name or use the first active hazard if there are any
            const areaHazard = activeHazards.find(h => h.description.toLowerCase().includes(tripForm.area.toLowerCase()) || h.location.toLowerCase().includes(tripForm.area.toLowerCase())) || (activeHazards.length > 0 ? activeHazards[0] : null);
            
            if (areaHazard) {
              // Deep copy so we don't mutate the static template permanently
              activeDest = { ...activeDest };
              activeDest.alertTitle = `Admin Verified: ${areaHazard.type}`;
              activeDest.alertText = `${areaHazard.description}`;
              activeDest.alertIcon = 'warning';
              activeDest.impactTitle = 'Hazard Reported';
              activeDest.impactStatus = 'Replanning advised';
            }
            
            return (
              <>
                {activeTab === 'itinerary' && (
                  <>
                    {!hasTrip ? (
                      <div className="empty-itinerary-card" style={{ maxWidth: '650px', margin: '24px auto' }}>
                        <span className="material-icons empty-icon">explore</span>
                        <h3>No Active Trip Planned</h3>
                        <p>Select one of our popular pre-designed Ceylon plans below or create a custom journey to experience real-time self-healing routing.</p>
                        
                        <button className="plan-journey-btn" onClick={() => setShowPlanner(true)} style={{ marginBottom: '24px' }}>
                          <span className="material-icons">add_circle</span> Plan Custom Journey
                        </button>

                        <div style={{ width: '100%', borderTop: '1px solid #cbd5e1', paddingTop: '20px' }}>
                          <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-dark)', fontSize: '16px' }}>Select and Add a Travel Plan</h4>
                          <div className="plans-selection-grid" style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '16px',
                            width: '100%'
                          }}>
                            {Object.keys(destinationData).map((destKey) => {
                              const dest = destinationData[destKey];
                              return (
                                <div key={destKey} className="preset-plan-card" style={{
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '12px',
                                  padding: '16px',
                                  textAlign: 'left',
                                  backgroundColor: '#f8fafc',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'space-between',
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                }}>
                                  <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary-emerald)', fontWeight: 'bold', marginBottom: '8px' }}>
                                      <span className="material-icons" style={{ fontSize: '18px' }}>place</span>
                                      {destKey} Adventure
                                    </div>
                                    <p style={{ fontSize: '12px', color: 'var(--text-medium)', margin: '0 0 12px 0', lineHeight: '1.4' }}>
                                      {destKey === 'Ella' && "Explore cascading waterfalls, Nine Arch Bridge, and scenic hiking trails."}
                                      {destKey === 'Kandy' && "Immerse in cultural heritage, temple of the tooth relic, and lake walks."}
                                      {destKey === 'Galle' && "Stroll historic fort ramparts, colonial streets, and scenic snorkeling reefs."}
                                      {destKey === 'Colombo' && "Enjoy coastal street food, historic museums, and Ceylonese urban culture."}
                                    </p>
                                  </div>
                                  <button 
                                    className="plan-journey-btn" 
                                    style={{ width: '100%', fontSize: '12px', padding: '8px 12px', marginTop: '8px' }}
                                    onClick={() => {
                                      const start = new Date();
                                      const end = new Date();
                                      end.setDate(end.getDate() + 3);
                                      
                                      const startStr = start.toISOString().slice(0, 16);
                                      const endStr = end.toISOString().slice(0, 16);
                                      
                                      setTripForm({
                                        area: destKey,
                                        startTime: startStr,
                                        endTime: endStr,
                                        budget: '500'
                                      });
                                      
                                      fetchItinerary(destKey, 500, startStr, endStr);
                                    }}
                                  >
                                    <span className="material-icons" style={{ fontSize: '14px' }}>check_circle</span> Add {destKey} Plan
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="trip-banner-card">
                          <div className="trip-banner-info">
                            <div className="trip-banner-title">
                              <span className="material-icons">navigation</span>
                              <span>Active Trip to <strong>{tripForm.area}</strong></span>
                            </div>
                            <div className="trip-banner-details">
                              <span>
                                <span className="material-icons">schedule</span>
                                {new Date(tripForm.startTime).toLocaleString()} - {new Date(tripForm.endTime).toLocaleString()}
                              </span>
                              <span className="divider-dot">•</span>
                              <span>
                                <span className="material-icons">payments</span>
                                Budget: ${tripForm.budget}
                              </span>
                            </div>
                          </div>
                          <button className="trip-modify-btn" onClick={() => setShowPlanner(true)}>
                            <span className="material-icons">edit</span> Edit Details
                          </button>
                        </div>

                        {/* Left / Upper Column Group */}
                        <div className="alert-group-left">
                          
                          {/* Alert Section (Monitoring Agent) */}
                          <div className="card-section alert-card">
                            <div className="alert-header">
                              <span className="alert-label">⚠️ ALERT DETECTED</span>
                              <div className="weather-icon-badge">
                                <span className="material-icons">{activeDest.alertIcon}</span>
                              </div>
                            </div>
                            <h3>{activeDest.alertTitle}</h3>
                            <p>{activeDest.alertText}</p>
                            <button 
                              className="plan-journey-btn" 
                              style={{ marginTop: '12px', width: '100%', background: '#f59e0b', color: '#fff', padding: '8px 12px' }}
                              onClick={fetchRearrangeItinerary}
                            >
                              <span className="material-icons" style={{ fontSize: '18px' }}>auto_awesome</span>
                              AI Replan Trip
                            </button>
                          </div>

                          {/* Impact Section */}
                          <div className="card-section impact-card">
                            <div className="card-title-row">
                              <span className="material-icons" style={{ color: '#ef4444' }}>block</span>
                              <h2>Impact</h2>
                            </div>
                            <div className="activity-horizontal-card">
                              <div className="activity-icon-box">
                                <span className="material-icons">landscape</span>
                              </div>
                              <div className="activity-meta">
                                <h4>{activeDest.impactTitle}</h4>
                                <span>Day 3 • {tripForm.area}, Sri Lanka</span>
                              </div>
                            </div>
                            <div className="status-warning-row">
                              <span className="material-icons" style={{ fontSize: '16px' }}>cancel</span>
                              <span>{activeDest.impactStatus}</span>
                            </div>
                          </div>

                          {/* Quick Language Snippet */}
                          <div className="card-section language-card compact-lang-widget">
                            <div className="card-title-row">
                              <span className="material-icons">g_translate</span>
                              <h2>Transit Assistant</h2>
                            </div>
                            <p style={{ fontSize: '12px', opacity: 0.9, margin: '0 0 10px 0' }}>Need transport to the alternative? Use this preset:</p>
                            <div className="language-bubble">
                              <span className="lang-label">Sinhala Pronunciation</span>
                              <span className="lang-text pronunciation" style={{ color: '#fff', fontSize: '14px' }}>
                                "Ivum pihum pan-thi-yata yan-na kee-yada?"
                              </span>
                            </div>
                            <button 
                              className={`play-audio-btn ${isPlayingAudio ? 'playing' : ''}`}
                              onClick={() => handlePlayAudio("Ivum pihum pan-thi-yata yan-na kee-yada")}
                            >
                              <span className="material-icons">{isPlayingAudio ? 'volume_up' : 'volume_mute'}</span>
                              Play Audio
                            </button>
                          </div>

                        </div>

                        {/* Right / Lower Column Group */}
                        <div className="alternatives-group-right">
                          
                          {/* Alternative Paths Section (Replanning Agent) */}
                          <div className="card-section">
                            <div className="card-title-row">
                              <span className="material-icons" style={{ color: '#005f56' }}>alt_route</span>
                              <h2>Alternative Paths</h2>
                            </div>
                            
                            <div className="options-grid">
                              
                              {/* Option A Card */}
                              <div 
                                className={`option-card ${selectedOption === 'A' ? 'selected' : ''}`}
                                onClick={() => handleSelectOption('A')}
                              >
                                <div className="option-image-container">
                                  <img src={activeDest.altImgA} alt={activeDest.altTitleA} className="option-image" />
                                  <span className="option-badge">{activeDest.altBadgeA}</span>
                                  <span className="option-meta-badge">{activeDest.altMetaA}</span>
                                </div>
                                <div className="option-body">
                                  <h3>{activeDest.altTitleA}</h3>
                                  <p>{activeDest.altDescA}</p>
                                  {selectedOption === 'A' && (
                                    <div className="selection-tick">
                                      <span className="material-icons">check_circle</span> Selected Alternative
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Option B Card */}
                              <div 
                                className={`option-card ${selectedOption === 'B' ? 'selected' : ''}`}
                                onClick={() => handleSelectOption('B')}
                              >
                                <div className="option-image-container">
                                  <img src={activeDest.altImgB} alt={activeDest.altTitleB} className="option-image" />
                                  <span className="option-badge">{activeDest.altBadgeB}</span>
                                  <span className="option-meta-badge">{activeDest.altMetaB}</span>
                                </div>
                                <div className="option-body">
                                  <h3>{activeDest.altTitleB}</h3>
                                  <p>{activeDest.altDescB}</p>
                                  {selectedOption === 'B' && (
                                    <div className="selection-tick">
                                      <span className="material-icons">check_circle</span> Selected Alternative
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Option C Card */}
                              {activeDest.altTitleC && (
                                <div 
                                  className={`option-card ${selectedOption === 'C' ? 'selected' : ''}`}
                                  onClick={() => handleSelectOption('C')}
                                >
                                  <div className="option-image-container">
                                    <img src={activeDest.altImgC} alt={activeDest.altTitleC} className="option-image" />
                                    <span className="option-badge">{activeDest.altBadgeC}</span>
                                    <span className="option-meta-badge">{activeDest.altMetaC}</span>
                                  </div>
                                  <div className="option-body">
                                    <h3>{activeDest.altTitleC}</h3>
                                    <p>{activeDest.altDescC}</p>
                                    {selectedOption === 'C' && (
                                      <div className="selection-tick">
                                        <span className="material-icons">check_circle</span> Selected Alternative
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                            </div>
                          </div>

                          {/* RENDER THE DYNAMIC ITINERARY HERE */}
                          {itineraryData && itineraryData.trip && (
                            <div className="dynamic-itinerary-container full-width-layout" style={{ 
                              marginTop: '32px',
                              gridColumn: '1 / -1',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '20px'
                            }}>
                              <h3 style={{ 
                                color: 'var(--text-dark)', 
                                marginBottom: '8px', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '8px',
                                fontSize: '20px',
                                fontWeight: '700'
                              }}>
                                <span className="material-icons" style={{ color: 'var(--teal-accent)' }}>map</span>
                                Your Dynamic Ceylon Route
                              </h3>
                              
                              {itineraryData.trip.map((dayData, dayIdx) => (
                                <div key={dayIdx} className="itinerary-day-section" style={{
                                  marginBottom: '16px',
                                  background: '#ffffff',
                                  borderRadius: '16px',
                                  padding: '24px',
                                  boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                                  borderLeft: '5px solid var(--teal-accent)'
                                }}>
                                  <h4 style={{ 
                                    margin: '0 0 16px 0', 
                                    fontSize: '18px', 
                                    color: 'var(--teal-accent)', 
                                    display: 'flex', 
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                  }}>
                                    <span>Day {dayData.day} - {dayData.city}</span>
                                    <span style={{ 
                                      fontSize: '12px', 
                                      background: '#e6f2f0', 
                                      padding: '4px 10px', 
                                      borderRadius: '12px', 
                                      color: 'var(--teal-accent)',
                                      fontWeight: '700'
                                    }}>
                                      {dayData.places.length} Attractions
                                    </span>
                                  </h4>
                                  
                                  <div className="day-places-timeline" style={{ 
                                    position: 'relative', 
                                    paddingLeft: '20px', 
                                    borderLeft: '2px dashed #cbd5e1', 
                                    marginLeft: '10px' 
                                  }}>
                                    {dayData.places.map((place, placeIdx) => (
                                      <div key={placeIdx} className="timeline-place-item" style={{
                                        position: 'relative',
                                        marginBottom: '24px',
                                        background: '#f8fafc',
                                        borderRadius: '12px',
                                        padding: '18px',
                                        border: '1px solid #e2e8f0',
                                        transition: 'all 0.2s ease'
                                      }}>
                                        {/* Timeline Dot */}
                                        <div style={{
                                          position: 'absolute',
                                          left: '-27px',
                                          top: '22px',
                                          width: '12px',
                                          height: '12px',
                                          borderRadius: '50%',
                                          background: 'var(--teal-accent)',
                                          border: '3px solid #ffffff',
                                          boxShadow: '0 0 0 2px var(--teal-accent)'
                                        }}></div>
                                        
                                        {/* Header Info */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '12px', marginBottom: '8px' }}>
                                          <div>
                                            <h5 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#0f172a', fontWeight: '700' }}>{place.name}</h5>
                                            <span style={{
                                              fontSize: '11px',
                                              background: '#f1f5f9',
                                              color: '#475569',
                                              padding: '2px 8px',
                                              borderRadius: '10px',
                                              fontWeight: '600',
                                              display: 'inline-block'
                                            }}>{place.type}</span>
                                          </div>
                                          <div style={{ textAlign: 'right', fontSize: '12px', color: '#64748b', lineHeight: '1.4' }}>
                                            <div>Duration: <strong>{place.estimatedVisitDuration}</strong></div>
                                            <div>Ticket: <strong>{place.entryFee}</strong></div>
                                          </div>
                                        </div>
                                        
                                        <p style={{ fontSize: '13px', color: '#475569', margin: '8px 0', lineHeight: '1.5' }}>
                                          {place.description}
                                        </p>
                                        
                                        {/* Details Grid */}
                                        <div style={{
                                          display: 'grid',
                                          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                          gap: '12px',
                                          marginTop: '12px',
                                          paddingTop: '12px',
                                          borderTop: '1px solid #e2e8f0',
                                          fontSize: '12px',
                                          color: '#64748b'
                                        }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span className="material-icons" style={{ fontSize: '14px' }}>access_time</span>
                                            Hours: {place.openingTime} - {place.closingTime}
                                          </div>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span className="material-icons" style={{ fontSize: '14px' }}>wb_sunny</span>
                                            Climate: {place.climate}
                                          </div>
                                          {place.howToReach && (
                                            <div style={{ gridColumn: '1 / -1', background: '#f1f5f9', padding: '8px 12px', borderRadius: '8px', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                              <span className="material-icons" style={{ fontSize: '16px', color: 'var(--teal-accent)' }}>directions_car</span>
                                              <span>How to reach: <strong>{place.howToReach.mode}</strong> (Takes {place.howToReach.estimatedTime}, Cost: {place.howToReach.estimatedCost})</span>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                        </div>
                      </>
                    )}
                  </>
                )}

                {activeTab === 'map' && (
                  <div className="tab-map-content full-width-layout">
                    {!hasTrip && !userLocation ? (
                      <div className="empty-map-state">
                        <span className="material-icons empty-icon">map</span>
                        <h3>Live Map Locked</h3>
                        <p>Please plan a trip or enable browser location services to view the live map.</p>
                        <button className="plan-journey-btn" onClick={() => { setActiveTab('itinerary'); setShowPlanner(true); }}>
                          <span className="material-icons">add_circle</span> Plan Your Journey
                        </button>
                      </div>
                    ) : (
                      <div className="card-section map-visualizer-card">
                        <div className="card-title-row">
                          <span className="material-icons" style={{ color: '#00897b' }}>navigation</span>
                          <h2>{hasTrip ? `${tripForm.area} Live Travel Map` : 'Live Travel Map'}</h2>
                        </div>
                        <div className="map-view-box">
                          <div ref={mapRef} style={{ width: '100vw', height: '100%', position: 'relative', outlineStyle: 'none' }}></div>
                        </div>
                        <div className="map-legend" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            {userLocation && (
                              <div className="legend-item" style={{ display: 'inline-block', marginRight: '15px' }}><span className="dot user-loc-legend"></span> You Are Here</div>
                            )}
                            {hasTrip && (
                              <div className="legend-item" style={{ display: 'inline-block' }}><span className="dot selected"></span> Planned Stops</div>
                            )}
                          </div>
                          <button 
                            onClick={() => setShowReportModal(!showReportModal)}
                            style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold' }}
                          >
                            <span className="material-icons" style={{ fontSize: '14px' }}>report_problem</span> Report Hazard
                          </button>
                        </div>
                        
                        {showReportModal && (
                          <div style={{ padding: '16px', background: '#fff', borderTop: '1px solid #e2e8f0', marginTop: '10px' }}>
                            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#1e293b' }}>Report Road Condition</h3>
                            {reportSuccess ? (
                              <div style={{ color: '#059669', fontSize: '13px', padding: '8px', background: '#d1fae5', borderRadius: '4px' }}>
                                {reportSuccess}
                              </div>
                            ) : (
                              <form onSubmit={handleReportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <select 
                                  value={reportData.type} 
                                  onChange={(e) => setReportData({...reportData, type: e.target.value})}
                                  style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                                >
                                  <option value="Traffic">Heavy Traffic</option>
                                  <option value="Accident">Accident</option>
                                  <option value="Road Closed">Road Closed</option>
                                  <option value="Weather Hazard">Weather Hazard (Flooding, Landslide)</option>
                                </select>
                                <textarea 
                                  placeholder="Describe the condition..." 
                                  value={reportData.description}
                                  onChange={(e) => setReportData({...reportData, description: e.target.value})}
                                  required
                                  style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', minHeight: '60px' }}
                                ></textarea>
                                <div style={{ fontSize: '11px', color: '#64748b' }}>
                                  <span className="material-icons" style={{ fontSize: '11px', verticalAlign: 'middle' }}>my_location</span>
                                  {userLocation ? ` Tagging location: Lat ${userLocation.lat.toFixed(4)}, Lng ${userLocation.lng.toFixed(4)}` : ' Waiting for location...'}
                                </div>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                  <button type="button" onClick={() => setShowReportModal(false)} style={{ padding: '6px 12px', border: 'none', background: '#e2e8f0', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                                  <button type="submit" disabled={!userLocation} style={{ padding: '6px 12px', border: 'none', background: '#00897b', color: 'white', borderRadius: '4px', cursor: 'pointer', opacity: userLocation ? 1 : 0.5 }}>Submit Report</button>
                                </div>
                              </form>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'assistant' && (
                  <div className="tab-assistant-content full-width-layout">
                    <div className="card-section assistant-hub-card">
                      <div className="card-title-row">
                        <span className="material-icons" style={{ color: '#00897b' }}>translate</span>
                        <h2>Language Agent Assistant</h2>
                      </div>
                      
                      {/* Category filters */}
                      <div className="category-chips">
                        <button 
                          className={`chip-btn ${assistantCategory === 'all' ? 'active' : ''}`}
                          onClick={() => setAssistantCategory('all')}
                        >
                          All Phrases
                        </button>
                        <button 
                          className={`chip-btn ${assistantCategory === 'transit' ? 'active' : ''}`}
                          onClick={() => setAssistantCategory('transit')}
                        >
                          Transit
                        </button>
                        <button 
                          className={`chip-btn ${assistantCategory === 'dining' ? 'active' : ''}`}
                          onClick={() => setAssistantCategory('dining')}
                        >
                          Dining
                        </button>
                        <button 
                          className={`chip-btn ${assistantCategory === 'emergency' ? 'active' : ''}`}
                          onClick={() => setAssistantCategory('emergency')}
                        >
                          Emergency
                        </button>
                      </div>

                      {/* Translation Deck */}
                      <div className="phrases-grid">
                        {presets
                          .filter(p => assistantCategory === 'all' || p.category === assistantCategory)
                          .map(phrase => (
                            <div key={phrase.id} className="phrase-card">
                              <div className="phrase-header">
                                <span className="category-label">{phrase.category}</span>
                                <button 
                                  className="play-speaker-btn"
                                  onClick={() => handlePlayAudio(phrase.pronunciation)}
                                >
                                  <span className="material-icons">volume_up</span>
                                </button>
                              </div>
                              <h4>{phrase.english}</h4>
                              <p className="sinhala-script">{phrase.sinhala}</p>
                              <p className="sinhala-pronounce">"{phrase.pronunciation}"</p>
                            </div>
                          ))}
                      </div>

                      {/* Custom translation box */}
                      <div className="custom-translator-section">
                        <h3>Custom Phrase translator</h3>
                        <form onSubmit={handleCustomTranslate} className="translate-form-box">
                          <input 
                            type="text" 
                            placeholder="Type English phrase (e.g. train, water, room, thank you)..." 
                            value={customTranslationText}
                            onChange={(e) => setCustomTranslationText(e.target.value)}
                          />
                          <button type="submit" className="translate-action-btn">Translate</button>
                        </form>

                        {translatedText && (
                          <div className="translation-result-box">
                            <span className="lang-label">Translation result</span>
                            <h4>{translatedText}</h4>
                            <p className="sinhala-script" style={{ color: '#005f56', fontSize: '18px' }}>{translatedSinhala}</p>
                            <p className="sinhala-pronounce" style={{ fontSize: '13px' }}>"{translatedPronunciation}"</p>
                            <button 
                              className="play-audio-btn" 
                              style={{ marginTop: '8px' }}
                              onClick={() => handlePlayAudio(translatedPronunciation)}
                            >
                              <span className="material-icons">volume_mute</span> Play Translation
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'admin' && user?.isAdmin && (
                  <div className="tab-admin-content full-width-layout">
                    <div className="card-section admin-panel-card">
                      <div className="card-title-row">
                        <span className="material-icons" style={{ color: '#ef4444' }}>admin_panel_settings</span>
                        <h2>Admin Moderation Dashboard</h2>
                      </div>
                      <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>Review and approve user-reported road conditions and hazards. Approved hazards will be globally synced to all maps and trigger automated replanning alerts for affected users.</p>
                      
                      <div className="pending-hazards-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {pendingHazards.length === 0 ? (
                          <div style={{ padding: '20px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '8px', color: '#94a3b8' }}>
                            <span className="material-icons" style={{ fontSize: '32px', marginBottom: '8px' }}>check_circle</span>
                            <p>No pending hazards to review. The roads are clear!</p>
                          </div>
                        ) : (
                          pendingHazards.map(hazard => (
                            <div key={hazard.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px', backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                  <span style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>{hazard.type}</span>
                                  <span style={{ fontSize: '12px', color: '#64748b' }}>Reported by: {hazard.userName}</span>
                                </div>
                                <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#1e293b' }}>{hazard.description}</h4>
                                <div style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <span className="material-icons" style={{ fontSize: '14px' }}>location_on</span>
                                  {hazard.location}
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button 
                                  onClick={() => handleHazardAction(hazard.id, 'reject')}
                                  style={{ padding: '6px 12px', border: '1px solid #e2e8f0', background: 'transparent', color: '#64748b', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
                                >
                                  Reject
                                </button>
                                <button 
                                  onClick={() => handleHazardAction(hazard.id, 'approve')}
                                  style={{ padding: '6px 12px', border: 'none', background: '#059669', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
                                >
                                  Approve
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="tab-profile-content full-width-layout">
                    
                    {/* Traveler Card */}
                    <div className="card-section traveler-info-card">
                      <div className="profile-hero-row">
                        <div className="profile-big-avatar">{getInitials(user?.name)}</div>
                        <div className="profile-name-meta">
                          <h3>{user?.name || 'Rohan Fernando'}</h3>
                          <span className="traveler-level-badge">Eco-Explorer</span>
                          <p>{user?.email || 'rohan@algo-rhythm.lk'}</p>
                        </div>
                      </div>
                      <div className="profile-stats-grid">
                        <div className="stat-box">
                          <span className="stat-val">{hasTrip ? tripForm.area : 'None'}</span>
                          <span className="stat-lbl">Location</span>
                        </div>
                        <div className="stat-box">
                          <span className="stat-val">{hasTrip ? 'Active' : 'No Trip'}</span>
                          <span className="stat-lbl">Agent State</span>
                        </div>
                        <div className="stat-box">
                          <span className="stat-val">Sri Lanka</span>
                          <span className="stat-lbl">Country</span>
                        </div>
                      </div>
                    </div>

                    {/* Travel Preferences */}
                    <div className="card-section preferences-card">
                      <div className="card-title-row">
                        <span className="material-icons" style={{ color: '#00897b' }}>tune</span>
                        <h2>Travel Preferences</h2>
                      </div>
                      <div className="preferences-list">
                        <div className="preference-item">
                          <span className="pref-label">Transit Mode</span>
                          <span className="pref-value">Tuk-Tuk & Train (Scenic Class)</span>
                        </div>
                        <div className="preference-item">
                          <span className="pref-label">Dietary</span>
                          <span className="pref-value">Traditional Ceylonese (Non-spicy alternate)</span>
                        </div>
                        <div className="preference-item">
                          <span className="pref-label">Temple Dress code</span>
                          <span className="pref-value">Strict Custom Dress Adherence</span>
                        </div>
                      </div>
                    </div>

                    {/* Travel Permits & Tickets */}
                    <div className="card-section permits-card">
                      <div className="card-title-row">
                        <span className="material-icons" style={{ color: '#00897b' }}>assignment</span>
                        <h2>Permits & Reservations</h2>
                      </div>
                      <div className="permits-list">
                        <div className="permit-item">
                          <div className="permit-info">
                            <h5>Sri Lanka ETA Electronic Visa</h5>
                            <p>Expiry: 30 Dec 2026</p>
                          </div>
                          <span className="status-badge active">Approved</span>
                        </div>
                        <div className="permit-item">
                          <div className="permit-info">
                            <h5>{hasTrip ? tripForm.area : 'Travel'} Transit Pass</h5>
                            <p>{hasTrip ? 'Reserved Access Ticket' : 'No active pass'}</p>
                          </div>
                          <span className={`status-badge ${hasTrip ? 'alert' : 'idle'}`}>
                            {hasTrip ? 'Suspended' : 'Idle'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Emergency Support Contacts */}
                    <div className="card-section emergency-contacts-card">
                      <div className="card-title-row">
                        <span className="material-icons" style={{ color: '#ef4444' }}>emergency</span>
                        <h2>Emergency Support</h2>
                      </div>
                      <div className="contacts-grid">
                        <div className="contact-item">
                          <h5>Tourist Police</h5>
                          <p>Dial 1912</p>
                        </div>
                        <div className="contact-item">
                          <h5>Local {hasTrip ? tripForm.area : 'Emergency'} Guide</h5>
                          <p>+94 77 123 4567</p>
                        </div>
                      </div>
                    </div>

                    {/* Logout button */}
                    <button className="profile-logout-btn" onClick={handleLogout}>
                      <span className="material-icons">logout</span> Sign Out
                    </button>
                  </div>
                )}
              </>
            );
          })()
        )}

      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-notification">
          <span className="material-icons">done</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation (BottomNavBar) */}
      <nav className="bottom-nav-bar">
        <div 
          className={`nav-item ${activeTab === 'itinerary' && !showPlanner ? 'active' : ''}`}
          onClick={() => { setActiveTab('itinerary'); setShowPlanner(false); }}
        >
          <span className="material-icons">event_note</span>
          <span>Itinerary</span>
        </div>
        <div 
          className={`nav-item ${activeTab === 'map' && !showPlanner ? 'active' : ''}`}
          onClick={() => { setActiveTab('map'); setShowPlanner(false); }}
        >
          <span className="material-icons">map</span>
          <span>Map</span>
        </div>
        <div 
          className={`nav-item ${activeTab === 'assistant' && !showPlanner ? 'active' : ''}`}
          onClick={() => { setActiveTab('assistant'); setShowPlanner(false); }}
        >
          <span className="material-icons">translate</span>
          <span>Assistant</span>
        </div>
        <div 
          className={`nav-item ${activeTab === 'profile' && !showPlanner ? 'active' : ''}`}
          onClick={() => { setActiveTab('profile'); setShowPlanner(false); }}
        >
          <span className="material-icons">person</span>
          <span>Profile</span>
        </div>
      </nav>

      {/* Planning Loading Overlay */}
      {isPlanningLoading && (
        <div className="planning-loading-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(255,255,255,0.85)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '16px'
        }}>
          <span className="auth-spinner" style={{ width: '40px', height: '40px', borderColor: '#00897b', borderTopColor: 'transparent' }}></span>
          <h3 style={{ color: '#005f56', margin: 0 }}>AI Agent Replanning Ceylon Route...</h3>
          <p style={{ color: '#64748b', margin: 0 }}>Querying Gemini Live Planning Agent...</p>
        </div>
      )}
    </div>
  );
}

export default App;
