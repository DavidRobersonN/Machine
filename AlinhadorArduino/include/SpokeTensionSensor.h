#ifndef SPOKE_TENSION_SENSOR_H
#define SPOKE_TENSION_SENSOR_H

#include <Arduino.h>

class SpokeTensionSensor {
private:
  int sensorPin;

  unsigned long interval;
  unsigned long lastReadTime;

  float calibrationFactor;
  float filteredRaw;
  int tareRaw;

  bool collecting;
  bool loadCellReading;

  bool isReady();
  int readRaw();
  float calculateKgFromRaw(int raw);
  float readKg();
  void sendValues(float kg);
  void sendLoadCellValue(float kg, long raw, bool ready);

public:
  SpokeTensionSensor(
    int sensorPin,
    unsigned long interval,
    float calibrationFactor
  );

  void begin();
  void update();

  void startCollection();
  void stopCollection();
  void tareLeft();
  void tareRight();
  void tareBoth();
  void setLeftCalibrationFactor(float factor);
  void setRightCalibrationFactor(float factor);
  void sendNow();
  void sendStatus();

  void startLoadCellReading();
  void stopLoadCellReading();
  void tareLoadCell();
  void setLoadCellCalibrationFactor(float factor);
  void sendLoadCellRawOnly();
  void sendLoadCellNow();
  void sendLoadCellStatus();
};

#endif
