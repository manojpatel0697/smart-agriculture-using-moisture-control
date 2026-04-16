#include <WiFi.h>
#include <HTTPClient.h>
#include "DHT.h"

#define DHTPIN 4
#define DHTTYPE DHT11
#define SOIL_PIN 34

const char* ssid = "Abcd";
const char* password = "bhanu512";
String apiKey = "
KXDN23OWI0I6XNEJ";

DHT dht(DHTPIN, DHTTYPE);

void setup(){
  Serial.begin(115200);
  WiFi.begin(ssid,password);
  dht.begin();

  while(WiFi.status()!=WL_CONNECTED){
    delay(1000);
  }
}

void loop(){
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  int s = analogRead(SOIL_PIN);

  HTTPClient http;
  String url = "http://api.thingspeak.com/update?api_key="+apiKey+
               "&field1="+String(s)+"&field2="+String(t)+"&field3="+String(h);

  http.begin(url);
  http.GET();
  http.end();

  delay(15000);
}
