#include "SpokeTensionSensor.h"
#include "Config.h"

SpokeTensionSensor::SpokeTensionSensor(
  int sensorPin,
  unsigned long interval,
  float calibrationFactor
) {
  this->sensorPin = sensorPin;
  this->interval = interval;
  this->calibrationFactor = calibrationFactor;

  lastReadTime = 0;
  filteredRaw = 0.0;
  tareRaw = 0;
  collecting = false;
  loadCellReading = false;
}

void SpokeTensionSensor::begin() {
  pinMode(sensorPin, INPUT);
  filteredRaw = readRaw();
  tareBoth();
}

void SpokeTensionSensor::update() {
  if (!collecting && !loadCellReading) {
    return;
  }

  unsigned long now = millis();

  if (now - lastReadTime < interval) {
    return;
  }

  lastReadTime = now;

  if (collecting) {
    sendNow();
  }

  if (loadCellReading) {
    sendLoadCellNow();
  }
}

bool SpokeTensionSensor::isReady() {
  return true;
}

int SpokeTensionSensor::readRaw() {
  if (LOAD_CELL_USE_FAKE_RAW) {
    return LOAD_CELL_FAKE_RAW_VALUE;
  }

  long total = 0;

  for (int i = 0; i < LOAD_CELL_SAMPLES; i++) {
    total += analogRead(sensorPin);
  }

  float averageRaw = (float)total / LOAD_CELL_SAMPLES;

  filteredRaw = (
    LOAD_CELL_FILTER_ALPHA * averageRaw +
    (1.0 - LOAD_CELL_FILTER_ALPHA) * filteredRaw
  );

  return round(filteredRaw);
}

float SpokeTensionSensor::calculateKgFromRaw(int raw) {
  if (calibrationFactor == 0.0) {
    return 0.0;
  }

  int delta = LOAD_CELL_READING_INVERTED
    ? tareRaw - raw
    : raw - tareRaw;

  return delta / calibrationFactor;
}

float SpokeTensionSensor::readKg() {
  return calculateKgFromRaw(readRaw());
}

void SpokeTensionSensor::sendValues(float kg) {
  Serial.print("SPOKE_TENSION:");
  Serial.print(kg, 3);
  Serial.print(",");
  Serial.println(0.0, 3);
}

void SpokeTensionSensor::sendLoadCellValue(float kg, long raw, bool ready) {
  Serial.print("LOAD_CELL:");
  Serial.print(kg, 6);
  Serial.print(",");
  Serial.print(raw);
  Serial.print(",");
  Serial.println(ready ? 1 : 0);
}

void SpokeTensionSensor::startCollection() {
  collecting = true;
  lastReadTime = 0;

  Serial.println("{\"success\":true,\"type\":\"spoke_tension_status\",\"collecting\":true,\"message\":\"coleta_tensao_raios_iniciada\"}");
}

void SpokeTensionSensor::stopCollection() {
  collecting = false;

  Serial.println("{\"success\":true,\"type\":\"spoke_tension_status\",\"collecting\":false,\"message\":\"coleta_tensao_raios_parada\"}");
}

void SpokeTensionSensor::tareLeft() {
  tareRaw = readRaw();

  Serial.println("{\"success\":true,\"type\":\"spoke_tension_status\",\"message\":\"tara_sensor_concluida\"}");
}

void SpokeTensionSensor::tareRight() {
  tareLeft();
}

void SpokeTensionSensor::tareBoth() {
  tareRaw = readRaw();

  Serial.println("{\"success\":true,\"type\":\"spoke_tension_status\",\"message\":\"tara_sensor_concluida\"}");
}

void SpokeTensionSensor::setLeftCalibrationFactor(float factor) {
  calibrationFactor = factor;

  Serial.println("{\"success\":true,\"type\":\"spoke_tension_status\",\"message\":\"calibracao_sensor_atualizada\"}");
}

void SpokeTensionSensor::setRightCalibrationFactor(float factor) {
  setLeftCalibrationFactor(factor);
}

void SpokeTensionSensor::sendNow() {
  sendValues(readKg());
}

void SpokeTensionSensor::sendStatus() {
  float kg = readKg();
  int raw = readRaw();

  Serial.print("{\"success\":true,\"type\":\"spoke_tension_status\",\"collecting\":");
  Serial.print(collecting ? "true" : "false");
  Serial.print(",\"left_kg\":");
  Serial.print(kg, 3);
  Serial.print(",\"right_kg\":");
  Serial.print(0.0, 3);
  Serial.print(",\"raw\":");
  Serial.print(raw);
  Serial.print(",\"tare_raw\":");
  Serial.print(tareRaw);
  Serial.print(",\"calibration_factor\":");
  Serial.print(calibrationFactor, 6);
  Serial.println(",\"message\":\"status_tensao_raios\"}");
}

void SpokeTensionSensor::startLoadCellReading() {
  loadCellReading = true;
  lastReadTime = 0;

  Serial.println("{\"success\":true,\"type\":\"load_cell_status\",\"reading_enabled\":true,\"message\":\"leitura_celula_carga_iniciada\"}");
}

void SpokeTensionSensor::stopLoadCellReading() {
  loadCellReading = false;

  Serial.println("{\"success\":true,\"type\":\"load_cell_status\",\"reading_enabled\":false,\"message\":\"leitura_celula_carga_parada\"}");
}

void SpokeTensionSensor::tareLoadCell() {
  tareRaw = readRaw();

  Serial.println("{\"success\":true,\"type\":\"load_cell_status\",\"message\":\"tara_celula_carga_concluida\"}");
}

void SpokeTensionSensor::setLoadCellCalibrationFactor(float factor) {
  calibrationFactor = factor;

  Serial.println("{\"success\":true,\"type\":\"load_cell_status\",\"message\":\"calibracao_celula_carga_atualizada\"}");
}

void SpokeTensionSensor::sendLoadCellRawOnly() {
  unsigned long now = millis();

  if (now - lastReadTime < interval) {
    return;
  }

  lastReadTime = now;

  Serial.println(readRaw());
}

void SpokeTensionSensor::sendLoadCellNow() {
  bool ready = isReady();
  int raw = readRaw();

  sendLoadCellValue(calculateKgFromRaw(raw), raw, ready);
}

void SpokeTensionSensor::sendLoadCellStatus() {
  bool ready = isReady();
  int raw = readRaw();
  float kg = calculateKgFromRaw(raw);

  Serial.print("{\"success\":true,\"type\":\"load_cell_status\",\"reading_enabled\":");
  Serial.print(loadCellReading ? "true" : "false");
  Serial.print(",\"ready\":");
  Serial.print(ready ? "true" : "false");
  Serial.print(",\"kg\":");
  Serial.print(kg, 6);
  Serial.print(",\"raw\":");
  Serial.print(raw);
  Serial.print(",\"tare_raw\":");
  Serial.print(tareRaw);
  Serial.print(",\"calibration_factor\":");
  Serial.print(calibrationFactor, 6);
  Serial.println(",\"message\":\"status_celula_carga\"}");
}
