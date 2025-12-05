const workshopConfig = {
  name: "NEWTECH AUTOS",
  phone: "+92 314 2042309",
  address: "Industrial Area, Karachi"
};

export interface WeatherData {
  temperature: number;
  condition: string;
  humidity: number;
  description: string;
  city: string;
}

export interface AirQualityData {
  aqi: number;
  level: string;
  city: string;
}

export interface CareTip {
  type: "weather" | "air_quality" | "driving" | "morning_checklist" | "service_based" | "hybrid";
  titleEn: string;
  titleUr: string;
  contentEn: string;
  contentUr: string;
  priority: number;
}

export async function fetchWeatherData(city: string = "Karachi"): Promise<WeatherData | null> {
  try {
    const response = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
    if (!response.ok) return null;
    
    const data = await response.json();
    const current = data.current_condition?.[0];
    
    if (!current) return null;
    
    return {
      temperature: parseInt(current.temp_C) || 30,
      condition: current.weatherDesc?.[0]?.value || "Clear",
      humidity: parseInt(current.humidity) || 60,
      description: current.weatherDesc?.[0]?.value || "Clear",
      city
    };
  } catch (error) {
    console.error("Weather API error:", error);
    return {
      temperature: 30,
      condition: "Clear",
      humidity: 60,
      description: "Clear",
      city
    };
  }
}

const cityBaselineAQI: Record<string, number> = {
  "Karachi": 95,
  "Lahore": 180,
  "Islamabad": 110,
  "Rawalpindi": 120,
  "Faisalabad": 150,
  "Multan": 130,
  "Peshawar": 140,
  "Quetta": 80,
  "Sialkot": 145,
  "Gujranwala": 160,
};

export function estimateAirQuality(city: string, weather: WeatherData | null): AirQualityData {
  const baseAqi = cityBaselineAQI[city] || 100;
  let adjustedAqi = baseAqi;
  
  const now = new Date();
  const month = now.getMonth();
  const hour = now.getHours();
  
  if (month >= 10 || month <= 1) {
    adjustedAqi += 80;
    if (city === "Lahore" || city === "Faisalabad" || city === "Multan") {
      adjustedAqi += 50;
    }
  } else if (month >= 6 && month <= 8) {
    adjustedAqi -= 20;
  }
  
  if (hour >= 6 && hour <= 9) {
    adjustedAqi += 30;
  } else if (hour >= 12 && hour <= 16) {
    adjustedAqi -= 15;
  }
  
  if (weather) {
    const condition = weather.condition.toLowerCase();
    
    if (condition.includes("rain") || condition.includes("thunder")) {
      adjustedAqi -= 60;
    } else if (condition.includes("dust") || condition.includes("sand")) {
      adjustedAqi += 100;
    } else if (condition.includes("haze") || condition.includes("mist")) {
      adjustedAqi += 60;
    } else if (condition.includes("fog")) {
      adjustedAqi += 50;
    } else if (condition.includes("smoke") || condition.includes("smog")) {
      adjustedAqi += 120;
    } else if (condition.includes("clear") || condition.includes("sunny")) {
      adjustedAqi -= 10;
    }
    
    if (weather.humidity > 85) {
      adjustedAqi += 25;
    } else if (weather.humidity < 30) {
      adjustedAqi += 15;
    }
    
    if (weather.temperature > 42) {
      adjustedAqi += 30;
    } else if (weather.temperature > 38) {
      adjustedAqi += 15;
    }
  }
  
  const variance = Math.floor(Math.random() * 20) - 10;
  adjustedAqi += variance;
  
  const aqi = Math.max(25, Math.min(450, Math.round(adjustedAqi)));
  
  let level: string;
  if (aqi <= 50) level = "Good";
  else if (aqi <= 100) level = "Moderate";
  else if (aqi <= 150) level = "Unhealthy for Sensitive Groups";
  else if (aqi <= 200) level = "Unhealthy";
  else if (aqi <= 300) level = "Very Unhealthy";
  else level = "Hazardous";
  
  return { aqi, level, city };
}

export async function fetchAirQualityData(city: string = "Karachi", weather?: WeatherData | null): Promise<AirQualityData> {
  return estimateAirQuality(city, weather || null);
}

const weatherTipsHot: CareTip[] = [
  {
    type: "weather",
    titleEn: "Hot Weather Car Care",
    titleUr: "گرم موسم میں گاڑی کی دیکھ بھال",
    contentEn: `🌡️ *Hot Weather Alert!*

Temperature is high today. Here are essential tips:

✅ Check your coolant level before driving
✅ Park in shade when possible
✅ Use sunshade on windscreen
✅ Check tire pressure (heat increases pressure)
✅ Keep water bottle for emergency
✅ Run AC on recirculation mode for first 5 mins

Stay safe! 🚗`,
    contentUr: `🌡️ *گرم موسم کی انتباہ!*

آج درجہ حرارت زیادہ ہے۔ ضروری ٹپس:

✅ چلنے سے پہلے کولنٹ چیک کریں
✅ جہاں ممکن ہو سائے میں پارک کریں
✅ ونڈاسکرین پر سن شیڈ لگائیں
✅ ٹائر پریشر چیک کریں (گرمی سے پریشر بڑھتا ہے)
✅ ایمرجنسی کے لیے پانی کی بوتل رکھیں
✅ AC پہلے 5 منٹ ری سرکولیشن موڈ پر چلائیں

محفوظ رہیں! 🚗`,
    priority: 1
  },
  {
    type: "weather",
    titleEn: "AC System Care in Summer",
    titleUr: "گرمیوں میں AC کی دیکھ بھال",
    contentEn: `❄️ *AC Care Tips*

Keep your AC running efficiently:

🔧 Clean AC vents regularly
🔧 Replace cabin air filter every 15,000 km
🔧 Run AC at least 10 mins weekly (even in winter)
🔧 If AC smells musty, get it serviced
🔧 Don't start AC immediately after engine start

Need AC service? Visit ${workshopConfig.name}! 📞 ${workshopConfig.phone}`,
    contentUr: `❄️ *AC کی دیکھ بھال کی ٹپس*

اپنی AC کو موثر رکھیں:

🔧 AC وینٹس باقاعدگی سے صاف کریں
🔧 ہر 15,000 کلومیٹر پر کیبن ایئر فلٹر بدلیں
🔧 ہفتے میں کم از کم 10 منٹ AC چلائیں
🔧 اگر AC سے بو آئے تو سروس کروائیں
🔧 انجن سٹارٹ کے فوری بعد AC نہ چلائیں

AC سروس کے لیے ${workshopConfig.name} آئیں! 📞 ${workshopConfig.phone}`,
    priority: 2
  }
];

const weatherTipsCold: CareTip[] = [
  {
    type: "weather",
    titleEn: "Cold Weather Car Care",
    titleUr: "سرد موسم میں گاڑی کی دیکھ بھال",
    contentEn: `🥶 *Cold Weather Alert!*

Temperature is low today. Essential tips:

✅ Let engine warm up for 1-2 minutes
✅ Check battery health (cold weakens batteries)
✅ Ensure wipers work properly
✅ Check antifreeze level
✅ Use defogger before driving
✅ Check all lights are working

Drive carefully! 🚗`,
    contentUr: `🥶 *سرد موسم کی انتباہ!*

آج درجہ حرارت کم ہے۔ ضروری ٹپس:

✅ انجن کو 1-2 منٹ گرم ہونے دیں
✅ بیٹری کی صحت چیک کریں (ٹھنڈ بیٹری کمزور کرتی ہے)
✅ وائپرز ٹھیک سے کام کر رہے ہیں یقینی بنائیں
✅ اینٹی فریز لیول چیک کریں
✅ چلنے سے پہلے ڈیفوگر استعمال کریں
✅ تمام لائٹس کام کر رہی ہیں چیک کریں

احتیاط سے چلائیں! 🚗`,
    priority: 1
  }
];

const weatherTipsRainy: CareTip[] = [
  {
    type: "weather",
    titleEn: "Rainy Day Driving Tips",
    titleUr: "بارش کے دن ڈرائیونگ ٹپس",
    contentEn: `🌧️ *Rainy Weather Alert!*

Rain expected today. Stay safe:

✅ Check wiper blades condition
✅ Reduce speed by 30%
✅ Keep headlights on
✅ Maintain extra distance from cars
✅ Avoid puddles when possible
✅ Check brakes work properly
✅ Don't use cruise control

Stay dry and safe! 🚗`,
    contentUr: `🌧️ *بارش کے موسم کی انتباہ!*

آج بارش متوقع ہے۔ محفوظ رہیں:

✅ وائپر بلیڈز کی حالت چیک کریں
✅ رفتار 30% کم کریں
✅ ہیڈلائٹس آن رکھیں
✅ گاڑیوں سے اضافی فاصلہ رکھیں
✅ جہاں ممکن ہو پانی سے بچیں
✅ بریکس ٹھیک سے کام کر رہے ہیں چیک کریں
✅ کروز کنٹرول استعمال نہ کریں

خشک اور محفوظ رہیں! 🚗`,
    priority: 1
  }
];

const airQualityTips: CareTip[] = [
  {
    type: "air_quality",
    titleEn: "Poor Air Quality Alert",
    titleUr: "خراب ہوا کی انتباہ",
    contentEn: `😷 *Air Quality Alert!*

Air quality is poor today. Protect yourself:

✅ Keep car windows closed
✅ Set AC to recirculation mode
✅ Replace cabin air filter if old
✅ Avoid driving during peak traffic
✅ Keep water in car
✅ If you have breathing issues, limit driving

Your health matters! 🚗`,
    contentUr: `😷 *ہوا کی کوالٹی کی انتباہ!*

آج ہوا کی کوالٹی خراب ہے۔ اپنی حفاظت کریں:

✅ گاڑی کی کھڑکیاں بند رکھیں
✅ AC ری سرکولیشن موڈ پر سیٹ کریں
✅ کیبن ایئر فلٹر بدلیں اگر پرانا ہے
✅ پیک ٹریفک میں ڈرائیونگ سے بچیں
✅ گاڑی میں پانی رکھیں
✅ اگر سانس کی تکلیف ہو تو ڈرائیونگ محدود کریں

آپ کی صحت اہم ہے! 🚗`,
    priority: 1
  }
];

const drivingTips: CareTip[] = [
  {
    type: "driving",
    titleEn: "Fuel Efficiency Tips",
    titleUr: "ایندھن کی بچت کی ٹپس",
    contentEn: `⛽ *Maximize Your Fuel Efficiency*

Get better mileage with these tips:

🚗 Maintain steady speed (60-80 km/h optimal)
🚗 Avoid rapid acceleration
🚗 Don't idle for more than 30 seconds
🚗 Keep tires properly inflated
🚗 Remove unnecessary weight
🚗 Use AC wisely
🚗 Plan routes to avoid traffic
🚗 Regular engine tune-ups help!

Save fuel, save money! 💰`,
    contentUr: `⛽ *ایندھن کی بچت زیادہ سے زیادہ کریں*

بہتر مائیلیج کے لیے یہ ٹپس:

🚗 مستحکم رفتار رکھیں (60-80 کلومیٹر/گھنٹہ بہترین)
🚗 تیز ایکسلریشن سے بچیں
🚗 30 سیکنڈ سے زیادہ آئیڈل نہ رہیں
🚗 ٹائر صحیح سے ہوا بھرے رکھیں
🚗 غیر ضروری وزن ہٹائیں
🚗 AC سمجھداری سے استعمال کریں
🚗 ٹریفک سے بچنے کے لیے راستہ پلان کریں
🚗 باقاعدہ انجن ٹیون اپ مدد کرتا ہے!

ایندھن بچائیں، پیسے بچائیں! 💰`,
    priority: 2
  },
  {
    type: "driving",
    titleEn: "Safe Driving Habits",
    titleUr: "محفوظ ڈرائیونگ کی عادات",
    contentEn: `🛡️ *Safe Driving Reminders*

Stay safe on the road:

✅ Always wear seatbelt
✅ Keep 3-second gap from car ahead
✅ Check mirrors every 5-8 seconds
✅ Use indicators before turning
✅ Avoid phone use while driving
✅ Stay alert at intersections
✅ Follow speed limits

Your family needs you home safe! 🏠`,
    contentUr: `🛡️ *محفوظ ڈرائیونگ کی یاد دہانی*

سڑک پر محفوظ رہیں:

✅ ہمیشہ سیٹ بیلٹ باندھیں
✅ آگے والی گاڑی سے 3 سیکنڈ کا فاصلہ رکھیں
✅ ہر 5-8 سیکنڈ میں آئینے چیک کریں
✅ موڑنے سے پہلے انڈیکیٹر استعمال کریں
✅ ڈرائیونگ میں فون استعمال نہ کریں
✅ چوراہوں پر چوکنا رہیں
✅ رفتار کی حد کی پیروی کریں

آپ کا خاندان آپ کو محفوظ گھر چاہتا ہے! 🏠`,
    priority: 3
  }
];

const morningChecklistTips: CareTip[] = [
  {
    type: "morning_checklist",
    titleEn: "Morning Pre-Drive Checklist",
    titleUr: "صبح ڈرائیو سے پہلے چیک لسٹ",
    contentEn: `☀️ *Good Morning! Pre-Drive Checklist*

Before starting your day:

🔍 Walk around car - check for any damage
🔍 Check all lights working
🔍 Check tire condition
🔍 Look under car for any leaks
🔍 Check mirrors adjusted properly
🔍 Ensure windscreen is clean
🔍 Check fuel level
🔍 Adjust seat and seatbelt

Have a safe journey! 🚗`,
    contentUr: `☀️ *صبح بخیر! ڈرائیو سے پہلے چیک لسٹ*

اپنا دن شروع کرنے سے پہلے:

🔍 گاڑی کے گرد چلیں - کوئی نقصان چیک کریں
🔍 تمام لائٹس کام کر رہی ہیں چیک کریں
🔍 ٹائر کی حالت چیک کریں
🔍 گاڑی کے نیچے کوئی لیکیج دیکھیں
🔍 آئینے صحیح سے سیٹ ہیں چیک کریں
🔍 ونڈ اسکرین صاف ہے یقینی بنائیں
🔍 ایندھن کی سطح چیک کریں
🔍 سیٹ اور سیٹ بیلٹ ایڈجسٹ کریں

محفوظ سفر ہو! 🚗`,
    priority: 1
  }
];

const hybridVehicleTips: CareTip[] = [
  {
    type: "hybrid",
    titleEn: "Hybrid Vehicle Care Tips",
    titleUr: "ہائبرڈ گاڑی کی دیکھ بھال",
    contentEn: `⚡ *Hybrid Vehicle Special Care*

Your hybrid needs special attention:

🔋 Keep battery charged between 20-80%
🔋 Avoid frequent short trips
🔋 Let regenerative braking charge battery
🔋 Regular software updates important
🔋 Check hybrid battery health yearly
🔋 Use ECO mode in city driving
🔋 Don't ignore warning lights!

Need hybrid service? Visit ${workshopConfig.name}! 📞 ${workshopConfig.phone}`,
    contentUr: `⚡ *ہائبرڈ گاڑی کی خصوصی دیکھ بھال*

آپ کی ہائبرڈ کو خاص توجہ چاہیے:

🔋 بیٹری 20-80% کے درمیان رکھیں
🔋 بار بار چھوٹے سفر سے بچیں
🔋 ریجنریٹو بریکنگ بیٹری چارج کرنے دیں
🔋 باقاعدہ سافٹ ویئر اپڈیٹس اہم ہیں
🔋 ہائبرڈ بیٹری کی صحت سالانہ چیک کریں
🔋 شہر میں ڈرائیونگ میں ECO موڈ استعمال کریں
🔋 وارننگ لائٹس کو نظرانداز نہ کریں!

ہائبرڈ سروس کے لیے ${workshopConfig.name} آئیں! 📞 ${workshopConfig.phone}`,
    priority: 1
  }
];

const serviceBasedTips: CareTip[] = [
  {
    type: "service_based",
    titleEn: "Routine Maintenance Reminder",
    titleUr: "معمول کی دیکھ بھال کی یاد دہانی",
    contentEn: `🔧 *Maintenance Reminder*

Keep your car running smooth:

📅 Oil change every 5,000 km
📅 Tire rotation every 10,000 km
📅 Brake inspection every 20,000 km
📅 Air filter every 15,000 km
📅 Coolant flush every 40,000 km

Due for service? Book now at ${workshopConfig.name}!
📞 ${workshopConfig.phone}`,
    contentUr: `🔧 *دیکھ بھال کی یاد دہانی*

اپنی گاڑی کو ہموار چلائیں:

📅 ہر 5,000 کلومیٹر پر آئل چینج
📅 ہر 10,000 کلومیٹر پر ٹائر روٹیشن
📅 ہر 20,000 کلومیٹر پر بریک انسپیکشن
📅 ہر 15,000 کلومیٹر پر ایئر فلٹر
📅 ہر 40,000 کلومیٹر پر کولنٹ فلش

سروس کا وقت ہے؟ ابھی ${workshopConfig.name} میں بک کریں!
📞 ${workshopConfig.phone}`,
    priority: 2
  }
];

export function getWeatherCondition(temp: number, condition: string): string {
  if (condition.toLowerCase().includes("rain") || condition.toLowerCase().includes("thunder")) {
    return "Rainy";
  }
  if (temp >= 35) return "Hot";
  if (temp <= 15) return "Cold";
  if (condition.toLowerCase().includes("humid")) return "Humid";
  return "Normal";
}

export function selectTipsForConditions(
  weather: WeatherData | null,
  airQuality: AirQualityData | null,
  isHybrid: boolean,
  lastServiceMileage?: number,
  currentMileage?: number
): CareTip[] {
  const urgentTips: CareTip[] = [];
  const importantTips: CareTip[] = [];
  const generalTips: CareTip[] = [];
  
  if (airQuality && airQuality.aqi > 150) {
    urgentTips.push(airQualityTips[Math.floor(Math.random() * airQualityTips.length)]);
  } else if (airQuality && airQuality.aqi > 100) {
    importantTips.push(airQualityTips[Math.floor(Math.random() * airQualityTips.length)]);
  }
  
  if (weather) {
    const condition = getWeatherCondition(weather.temperature, weather.condition);
    
    if (condition === "Hot" && weather.temperature > 40) {
      urgentTips.push(weatherTipsHot[Math.floor(Math.random() * weatherTipsHot.length)]);
    } else if (condition === "Hot") {
      importantTips.push(weatherTipsHot[Math.floor(Math.random() * weatherTipsHot.length)]);
    } else if (condition === "Rainy") {
      importantTips.push(weatherTipsRainy[Math.floor(Math.random() * weatherTipsRainy.length)]);
    } else if (condition === "Cold") {
      importantTips.push(weatherTipsCold[Math.floor(Math.random() * weatherTipsCold.length)]);
    }
  }
  
  if (lastServiceMileage && currentMileage) {
    const milesSinceService = currentMileage - lastServiceMileage;
    if (milesSinceService > 4500) {
      urgentTips.push(serviceBasedTips[0]);
    } else if (milesSinceService > 3500) {
      importantTips.push(serviceBasedTips[0]);
    }
  }
  
  if (isHybrid) {
    importantTips.push(hybridVehicleTips[Math.floor(Math.random() * hybridVehicleTips.length)]);
  }
  
  generalTips.push(drivingTips[Math.floor(Math.random() * drivingTips.length)]);
  
  const dayOfWeek = new Date().getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    generalTips.push(morningChecklistTips[0]);
  }
  
  const allTips = [...urgentTips, ...importantTips, ...generalTips];
  const uniqueTips: CareTip[] = [];
  const seenTypes = new Set<string>();
  
  for (const tip of allTips) {
    if (!seenTypes.has(tip.type)) {
      uniqueTips.push(tip);
      seenTypes.add(tip.type);
    }
  }
  
  return uniqueTips.slice(0, 4);
}

export function formatCareTipsMessage(
  tips: CareTip[],
  customerName: string,
  vehicleName: string,
  weather: WeatherData | null,
  airQuality: AirQualityData | null,
  language: "en" | "ur" = "en"
): string {
  const greeting = language === "ur" 
    ? `السلام علیکم ${customerName} صاحب! 🚗\n\nآپ کی گاڑی *${vehicleName}* کے لیے آج کی دیکھ بھال کی ٹپس:`
    : `Hello ${customerName}! 🚗\n\nHere are today's care tips for your *${vehicleName}*:`;
  
  let weatherInfo = "";
  if (weather) {
    weatherInfo = language === "ur"
      ? `\n\n🌤️ موجودہ موسم: ${weather.temperature}°C, ${weather.description}`
      : `\n\n🌤️ Current Weather: ${weather.temperature}°C, ${weather.description}`;
  }
  
  if (airQuality) {
    weatherInfo += language === "ur"
      ? `\n😷 ہوا کی کوالٹی: ${airQuality.level} (AQI: ${airQuality.aqi})`
      : `\n😷 Air Quality: ${airQuality.level} (AQI: ${airQuality.aqi})`;
  }
  
  const tipContents = tips.map(tip => 
    language === "ur" ? tip.contentUr : tip.contentEn
  ).join("\n\n---\n\n");
  
  const footer = language === "ur"
    ? `\n\n---\n\n🏪 *${workshopConfig.name}*\n📞 ${workshopConfig.phone}\n📍 ${workshopConfig.address}\n\nیہ پیغامات بند کرنے کے لیے "UNSUBSCRIBE" ٹائپ کریں`
    : `\n\n---\n\n🏪 *${workshopConfig.name}*\n📞 ${workshopConfig.phone}\n📍 ${workshopConfig.address}\n\nType "UNSUBSCRIBE" to stop receiving these tips`;
  
  return greeting + weatherInfo + "\n\n" + tipContents + footer;
}

export function generateWhatsAppUrl(phone: string, message: string): string {
  const formattedPhone = phone.replace(/\D/g, "");
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
}

export function getSubscribeMessage(language: "en" | "ur" = "en"): string {
  return language === "ur"
    ? `🚗 *${workshopConfig.name} - گاڑی کی دیکھ بھال کی ٹپس*\n\nآپ کو ہر 2-3 دن بعد موسم اور گاڑی کی دیکھ بھال کے بارے میں مفید ٹپس ملیں گی۔\n\n✅ سبسکرائب کرنے کے لیے "SUBSCRIBE" ٹائپ کریں\n❌ انسبسکرائب کرنے کے لیے "UNSUBSCRIBE" ٹائپ کریں`
    : `🚗 *${workshopConfig.name} - Vehicle Care Tips*\n\nYou'll receive helpful tips about weather and vehicle care every 2-3 days.\n\n✅ Type "SUBSCRIBE" to start receiving tips\n❌ Type "UNSUBSCRIBE" to stop receiving tips`;
}
