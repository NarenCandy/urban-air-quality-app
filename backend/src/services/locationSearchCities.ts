/**
 * Curated list of Indian cities with real state names and geo-coordinates
 */
export const INDIAN_CITIES: Array<{
  name: string;
  state: string;
  lat: number;
  lon: number;
}> = [
  // Tamil Nadu
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lon: 80.2707 },
  { name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0168, lon: 76.9558 },
  { name: 'Madurai', state: 'Tamil Nadu', lat: 9.9252, lon: 78.1198 },
  { name: 'Salem', state: 'Tamil Nadu', lat: 11.6643, lon: 78.146 },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu', lat: 10.7905, lon: 78.7047 },
  { name: 'Tirunelveli', state: 'Tamil Nadu', lat: 8.7139, lon: 77.7567 },
  { name: 'Vellore', state: 'Tamil Nadu', lat: 12.9165, lon: 79.1325 },
  { name: 'Erode', state: 'Tamil Nadu', lat: 11.341, lon: 77.7172 },
  { name: 'Thoothukudi', state: 'Tamil Nadu', lat: 8.7642, lon: 78.1348 },

  // Maharashtra
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lon: 72.8777 },
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lon: 73.8567 },
  { name: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lon: 79.0882 },
  { name: 'Thane', state: 'Maharashtra', lat: 19.2183, lon: 72.9781 },
  { name: 'Nashik', state: 'Maharashtra', lat: 19.9975, lon: 73.7898 },
  { name: 'Navi Mumbai', state: 'Maharashtra', lat: 19.033, lon: 73.0297 },

  // Delhi NCR
  { name: 'Delhi', state: 'Delhi NCR', lat: 28.6139, lon: 77.209 },
  { name: 'New Delhi', state: 'Delhi NCR', lat: 28.6139, lon: 77.209 },
  { name: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lon: 77.391 },
  { name: 'Greater Noida', state: 'Uttar Pradesh', lat: 28.4744, lon: 77.504 },
  { name: 'Gurugram', state: 'Haryana', lat: 28.4595, lon: 77.0266 },
  { name: 'Faridabad', state: 'Haryana', lat: 28.4089, lon: 77.3178 },
  { name: 'Ghaziabad', state: 'Uttar Pradesh', lat: 28.6692, lon: 77.4538 },

  // Karnataka
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lon: 77.5946 },
  { name: 'Bangalore', state: 'Karnataka', lat: 12.9716, lon: 77.5946 },
  { name: 'Mysuru', state: 'Karnataka', lat: 12.2958, lon: 76.6394 },
  { name: 'Mangaluru', state: 'Karnataka', lat: 12.9141, lon: 74.856 },
  { name: 'Hubballi', state: 'Karnataka', lat: 15.3647, lon: 75.124 },

  // Telangana & Andhra Pradesh
  { name: 'Hyderabad', state: 'Telangana', lat: 17.385, lon: 78.4867 },
  { name: 'Warangal', state: 'Telangana', lat: 17.9689, lon: 79.5941 },
  {
    name: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    lat: 17.6868,
    lon: 83.2185,
  },
  { name: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.5062, lon: 80.648 },

  // West Bengal
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lon: 88.3639 },
  { name: 'Howrah', state: 'West Bengal', lat: 22.5958, lon: 88.2636 },
  { name: 'Siliguri', state: 'West Bengal', lat: 26.7271, lon: 88.3953 },

  // Gujarat
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lon: 72.5714 },
  { name: 'Surat', state: 'Gujarat', lat: 21.1702, lon: 72.8311 },
  { name: 'Vadodara', state: 'Gujarat', lat: 22.3072, lon: 73.1812 },
  { name: 'Rajkot', state: 'Gujarat', lat: 22.3039, lon: 70.8022 },

  // Rajasthan
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lon: 75.7873 },
  { name: 'Jodhpur', state: 'Rajasthan', lat: 26.2389, lon: 73.0243 },
  { name: 'Udaipur', state: 'Rajasthan', lat: 24.5854, lon: 73.7125 },
  { name: 'Kota', state: 'Rajasthan', lat: 25.2138, lon: 75.8648 },

  // Uttar Pradesh
  { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lon: 80.9462 },
  { name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4499, lon: 80.3319 },
  { name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lon: 82.9739 },
  { name: 'Agra', state: 'Uttar Pradesh', lat: 27.1767, lon: 78.0081 },
  { name: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.4358, lon: 81.8463 },

  // Punjab, Haryana & Chandigarh
  { name: 'Chandigarh', state: 'Chandigarh', lat: 30.7333, lon: 76.7794 },
  { name: 'Ludhiana', state: 'Punjab', lat: 30.901, lon: 75.8573 },
  { name: 'Amritsar', state: 'Punjab', lat: 31.634, lon: 74.8723 },

  // Kerala
  { name: 'Kochi', state: 'Kerala', lat: 9.9312, lon: 76.2673 },
  { name: 'Thiruvananthapuram', state: 'Kerala', lat: 8.5241, lon: 76.9366 },
  { name: 'Kozhikode', state: 'Kerala', lat: 11.2588, lon: 75.7804 },

  // Bihar & Jharkhand
  { name: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1376 },
  { name: 'Ranchi', state: 'Jharkhand', lat: 23.3441, lon: 85.3096 },
  { name: 'Jamshedpur', state: 'Jharkhand', lat: 22.8046, lon: 86.2029 },

  // Madhya Pradesh
  { name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lon: 77.4126 },
  { name: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lon: 75.8577 },

  // Odisha
  { name: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lon: 85.8245 },
  { name: 'Cuttack', state: 'Odisha', lat: 20.4625, lon: 85.883 },

  // Assam
  { name: 'Guwahati', state: 'Assam', lat: 26.1445, lon: 91.7362 },
];
