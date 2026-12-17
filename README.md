# TinyML Predictive Maintenance Dashboard

An Industrial IoT (IIoT) dashboard prototype for monitoring equipment condition through simulated vibration and temperature telemetry. The project explores how embedded sensors, edge intelligence and a web monitoring interface could work together to identify potential equipment faults before they lead to downtime.

**[Live dashboard](https://tinyml-predictive-ma-89cr.bolt.host)** · **[Source code](https://github.com/kumbalakalyani07/tinyml-predictive-maintenance)**

**Project status:** Published software prototype | Simulated telemetry | Physical hardware integration planned

![Published dashboard showing fleet health, synthetic vibration spectrum and anomaly history](docs/screenshots/published-dashboard.webp)

## Problem statement

Industrial motors, fans, pumps and other rotating machinery can develop faults such as imbalance or obstruction. Changes in vibration and temperature can provide useful clues about deteriorating equipment health.

This project focuses on the monitoring layer: presenting sensor measurements, highlighting unusual conditions and making equipment status easy to inspect. Its longer-term goal is to connect the dashboard to a low-cost microcontroller-based sensing and fault-detection system.

## Current dashboard

The published prototype provides a fleet-monitoring interface with the following screens and visualizations:

| Feature | Purpose |
| --- | --- |
| Dashboard | Fleet health overview, active devices, open anomalies, average vibration and temperature |
| Devices | Dedicated screen for monitoring equipment and health status |
| Sensor readings | Dedicated screen for inspecting equipment telemetry |
| Anomalies | Dedicated screen for reviewing flagged conditions |
| Vibration spectrum | Synthetic frequency-domain visualization for condition-monitoring demonstrations |
| Anomaly history | 14-day history chart for visualizing changes in reported events |

The telemetry, scores and frequency spectrum are demonstration data. They are not measurements from a deployed industrial sensor network or the output of a validated on-device ML model.

## Try the demo

1. Open the [published dashboard](https://tinyml-predictive-ma-89cr.bolt.host).
2. Review the fleet health summary and the vibration spectrum.
3. Explore the Devices, Sensor Readings and Anomalies navigation sections.
4. Compare the equipment status and anomaly history to understand the intended monitoring workflow.

No physical hardware is needed to explore the published demo.

## Proposed embedded and Edge AI architecture

The target design moves signal acquisition and fault inference closer to the machine, using a microcontroller rather than relying entirely on cloud processing.

```mermaid
flowchart LR
    A["Vibration and temperature sensors"] --> B["ESP32 / STM32<br/>Acquisition and feature extraction"]
    B --> C["TensorFlow Lite Micro<br/>On-device inference"]
    C --> D["Wi-Fi / MQTT<br/>Telemetry and fault events"]
    D --> E["Backend and database"]
    E --> F["Monitoring dashboard"]
```

| Layer | Proposed implementation |
| --- | --- |
| Sensing | MPU6050 accelerometer over I²C; DS18B20 temperature sensor over 1-Wire, or DHT22 where suitable |
| Embedded processing | ESP32 as the primary microcontroller; STM32F4 as an alternative |
| Signal processing | Windowed acceleration samples, RMS and frequency-domain features |
| Edge inference | TensorFlow Lite Micro model for distinguishing normal operation, imbalance and obstruction |
| Communications | MQTT over Wi-Fi using ESP32, or an appropriate network interface for STM32 |
| Monitoring | Telemetry ingestion, persistent storage, anomaly records and dashboard visualization |

![Earlier prototype screenshot illustrating the proposed sensor-to-dashboard architecture](docs/screenshots/proposed-architecture.webp)

*Architecture illustration from the earlier prototype. The sensors, firmware, MQTT link and on-device model are proposed components, not verified hardware integrations.*

### Signal-processing considerations

For a physical implementation, acceleration samples must be collected at a known sampling rate and calibrated before generating features. RMS acceleration and dominant frequency components can help characterize vibration. If RMS **velocity** is reported in mm/s, it needs a validated conversion from acceleration to velocity or an appropriate velocity measurement.

A synthetic spectrum is useful for demonstrating the interface, but it is not equivalent to computing an FFT from measured vibration samples. A model's anomaly score is also not proof of fault severity without validation against labeled measurements.

## Technology and repository structure

The current Bolt-exported repository includes TypeScript, Vite and Tailwind CSS configuration, npm package manifests and Supabase migration files. The project documentation describes a React dashboard. The exact package versions, runtime configuration and database setup should be verified against the current source before local deployment.

```text
tinyml-predictive-maintenance/
├── .bolt/
├── src/
├── supabase/
│   └── migrations/
├── index.html
├── package.json
├── package-lock.json
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

The repository structure above reflects the visible Bolt export, with this README added as documentation. The earlier prototype documentation also described an Express API, PostgreSQL, Drizzle ORM, OpenAPI and pnpm workspace structure. These should not be assumed to be dependencies of the current Bolt export.

### Local development

The hosted demo is the recommended starting point. To work locally, clone or download the repository, inspect the current `package.json` scripts and dependencies, and review the Supabase migrations and environment-variable requirements. Local installation and database initialization commands have not yet been validated for this exported version.

Keep credentials and environment files out of version control. Database migrations define schema changes; they are not a backup of live database records.

## Earlier prototype: development gallery

The following screenshots document an earlier design iteration. They show the evolution of the project and illustrate additional interfaces that are not confirmed in the current published version.

| Monitoring | Sensor telemetry |
| --- | --- |
| ![Earlier dashboard with synthetic vibration spectrum and recent anomalies](docs/screenshots/earlier-dashboard.webp) | ![Earlier sensor readings table with acceleration, temperature, RMS and simulated fault scores](docs/screenshots/earlier-telemetry.webp) |

The earlier interface included selectable normal, imbalance and obstruction simulation modes, device and state filters, and a CSV export control. A system health report also displayed device status, average temperature, average RMS vibration and a print/save PDF control.

<details>
<summary>View earlier system health report</summary>

![Earlier prototype system health report](docs/screenshots/earlier-report.webp)

</details>

## Validation and next steps

- [x] Build and publish a dashboard prototype for simulated equipment monitoring.
- [x] Visualize fleet status, synthetic vibration spectra and anomaly history.
- [x] Document a proposed embedded sensor-to-dashboard architecture.
- [ ] Connect an ESP32 to an MPU6050 and a suitable temperature sensor.
- [ ] Collect and label normal and controlled fault-condition data; document sampling frequency, sensor placement and calibration.
- [ ] Implement real feature extraction and train, quantize and deploy a TinyML model.
- [ ] Validate model accuracy, false alerts, inference latency and MCU memory usage.
- [ ] Transmit actual sensor features and fault events to the dashboard; verify timestamping, reconnection and consistent event counts.
- [ ] Confirm end-to-end operation and publish a reproducible setup guide.

The current project is a portfolio and learning prototype, not a production-ready maintenance or safety system. Hardware performance, model accuracy and real-world fault-detection reliability have not yet been demonstrated.

## Author

**Kumbala Kalyani**  
B.Tech, Electronics and Communication Engineering · Presidency University, Bengaluru · 2027

Interests: embedded systems, firmware, Edge AI, signal processing, industrial IoT and semiconductor engineering.

[GitHub profile](https://github.com/kumbalakalyani07)
