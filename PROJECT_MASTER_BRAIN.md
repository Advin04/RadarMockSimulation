# PROJECT MASTER BRAIN: Electronic Warfare (EW) Threat Intelligence, Emitter Classification & Mission Simulation System (`FORMitis`)

---

## 1. Executive Summary & Core Mission Purpose

### 1.1 Project Identity & Overview
`FORMitis` (EW Radar System) is an enterprise-grade tactical Electronic Warfare (EW) and Electronic Intelligence (ELINT) software platform designed for defense applications. It provides real-time threat intelligence cataloging, automated radar signal emitter classification using Artificial Intelligence / Machine Learning (AI/ML), Swerling-1 target detection flight path survivability simulation, and an AI Threat Copilot powered by Retrieval-Augmented Generation (RAG).

### 1.2 Target Operational Domain
- **Primary Domain**: Electronic Warfare (EW), Signal Intelligence (SIGINT), Electronic Support Measures (ESM), Tactical Flight Planning.
- **Geospatial Focus**: Regional tactical radar asset monitoring across Pakistan and China border regions.
- **Operational Goal**: Provide tactical operators with actionable radar threat assessments, automated emitter identification from intercepted signal parameters, optimal low-observability flight route analysis, and AI-driven countermeasure recommendations.

---

## 2. Comprehensive System Architecture & Tech Stack Matrix

The system follows a decoupled, 4-tier microservice architecture containerized via Docker and Docker Compose.

```
+-----------------------------------------------------------------------------------+
|                                  USER / OPERATOR                                  |
+-----------------------------------------------------------------------------------+
                                          |
                                    HTTP / REST
                                          v
+-----------------------------------------------------------------------------------+
|                        FRONTEND TIER (React 18 + Vite + NGINX)                    |
|  - Tactical HUD Dark UI (Vanilla CSS)                                             |
|  - Interactive Map Engine (Leaflet + React-Leaflet)                               |
|  - Dynamic Signal Oscilloscope (HTML5 Canvas)                                     |
|  - AI Threat Copilot Interface                                                    |
+-----------------------------------------------------------------------------------+
                                          |
                                    HTTP / REST (Port 8081)
                                          v
+-----------------------------------------------------------------------------------+
|                    BACKEND API GATEWAY TIER (Java 21 + Spring Boot 3)             |
|  - Stateless Security & Authentication (Spring Security + JWT + BCrypt)           |
|  - Database Access & ORM (Spring Data JPA / Hibernate)                            |
|  - Microservice RestTemplate Proxy Gateway (`MlController`)                       |
+-----------------------------------------------------------------------------------+
                       /                                     \
               SQL / JDBC                               HTTP / REST (Port 5000)
                  v                                           v
+----------------------------------+     +------------------------------------------+
|       DATABASE TIER              |     |          AI / MATH ENGINE TIER           |
|  - PostgreSQL 15                 |     |  - Flask Microservice (Python 3.10)      |
|  - Relational Schema (Radars,    |     |  - ML Classifier (Random Forest)         |
|    Users, Countermeasures)       |     |  - Swerling 1 Physics Simulation Engine  |
+----------------------------------+     |  - Gemini GenAI API + Local RAG Fallback |
                                         +------------------------------------------+
```

### 2.1 Complete Technology Stack Summary Table

| Component Layer | Technology Chosen | Version / Dependency | Purpose & Functionality |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | `18.3.1` | User interface component architecture |
| **Build Tool & HMR** | Vite | `5.4.2` | High-speed frontend bundling & development server |
| **Frontend Routing** | React Router DOM | `6.26.2` | Client-side page navigation & JWT PrivateRoute protection |
| **Mapping Engine** | Leaflet & React-Leaflet | `1.9.4` / `4.2.1` | Geospatial radar threat dome visualization & flight path planning |
| **HTTP Client** | Axios | `1.7.7` | Asynchronous REST API requests to backend gateway |
| **Icons & UI Feedback**| React Icons & Lucide React | `5.3.0` / `0.439.0` | Tactical HUD icons, alerts, and navigation indicators |
| **Backend Runtime** | Java OpenJDK | `21` | High-concurrency enterprise backend execution |
| **Backend Framework** | Spring Boot | `3.4.3` | REST Controllers, Security, JPA ORM, Microservice Gateway |
| **Security & Auth** | Spring Security + JJWT | `0.11.5` | Stateless JWT bearer authentication, BCrypt password hashing |
| **Database** | PostgreSQL | `15-alpine` | Relational persistence for Radars, Users, and EW Countermeasures |
| **AI/ML Engine** | Python Flask | `3.10` / Flask `3.0.3` | Scientific computing microservice running ML model & physics sim |
| **ML Framework** | Scikit-Learn | `1.5.1` | Random Forest Classifier for signal emitter identification |
| **Numerical & Math** | NumPy & SciPy | `1.26.4` / `1.13.1` | Radar Range Equations, Swerling 1 incomplete Gamma functions |
| **Generative AI** | Google Gemini API | `google-generativeai` | LLM Threat Intelligence Copilot with prompt-engineered RAG |
| **Containerization** | Docker & Docker Compose | Compose V2 | Multi-container isolation, deployment, and local orchestration |

---

## 3. Architectural Rationale: What Was Opted vs. What Was Avoided

### 3.1 Backend: Spring Boot (Java 21) vs. Node.js / Express
- **Opted**: Java 21 with Spring Boot 3.
- **Why Opted**: Enterprise defense software requires strict type safety, predictable memory management under high throughput, standardized ORM patterns (JPA/Hibernate), and robust built-in security frameworks (Spring Security). Java 21's Virtual Threads provide high concurrency without event loop blocking.
- **Why Avoided**: Node.js / Express was avoided because JavaScript's single-threaded event loop can suffer under cpu-bound calculations, and its dynamic typing introduces runtime contract ambiguities in mission-critical defense data pipelines.

### 3.2 AI Microservice: Python Flask vs. In-Java ML (Weka / DL4J)
- **Opted**: Python 3.10 with Flask as a dedicated AI/Math microservice.
- **Why Opted**: Python is the absolute industry standard for ML and scientific compute (`scikit-learn`, `joblib`, `scipy.special`). SciPy provides native vectorized implementations of the upper incomplete Gamma function ($\gamma$) required for Swerling 1 radar fluctuation calculations. Additionally, the official Google GenAI SDK is natively maintained in Python.
- **Why Avoided**: Running ML models inside Java using DeepLearning4J or Weka was avoided due to limited library support, heavy memory footprints, awkward native code bindings (JNI), and lack of first-class LLM SDK integrations.

### 3.3 Database: PostgreSQL vs. MongoDB / NoSQL
- **Opted**: PostgreSQL 15 relational database.
- **Why Opted**: Radar assets, user credentials, and EW countermeasures possess strict relational dependencies (e.g., Foreign Key mapping from `ew_countermeasures` to `radars`). PostgreSQL guarantees ACID compliance, strict transactional safety, and can be seamlessly extended with PostGIS for spatial queries.
- **Why Avoided**: MongoDB / NoSQL was avoided because document stores lack strict schema enforcement and transactional foreign key constraints, leading to data duplication and potential state corruption in tactical database catalogs.

### 3.4 Frontend Styling: Custom Vanilla CSS vs. Tailwind CSS / Material UI
- **Opted**: Custom Vanilla CSS using standard CSS Variables (CSS Custom Properties).
- **Why Opted**: Complete control over a low-latency, custom military cyberpunk dark HUD aesthetic (`--bg-primary: #0a0d14`, `--accent-green: #00ff66`, `--alert-red: #ff3300`). Zero build-step CSS bloat, instant rendering, and lightweight style definitions.
- **Why Avoided**: Tailwind CSS and generic UI component libraries (MUI, Bootstrap) were avoided because their pre-styled components produce a generic consumer web application look, requiring extensive utility overrides to achieve a military tactical dark HUD theme.

### 3.5 Mapping Engine: Leaflet / React-Leaflet vs. Google Maps / CesiumJS
- **Opted**: Leaflet with OpenStreetMap tile servers.
- **Why Opted**: Lightweight footprint, zero commercial API key requirements, fast vector rendering (canvas/SVG overlays for radar threat domes and polylines), and full offline deployment capability.
- **Why Avoided**: Google Maps requires proprietary cloud API keys and billing (unusable in air-gapped defense networks). CesiumJS was avoided for the initial version due to heavy WebGL GPU memory requirements when rendering standard 2D tactical maps.

### 3.6 LLM Integration: Gemini API with Local Offline RAG Fallback
- **Opted**: Google Gemini API (`gemma-4-26b-a4b-it`, `gemini-2.0-flash`) augmented with a custom **Local Offline RAG Fallback Engine**.
- **Why Opted**: When connected to the internet, Gemini provides advanced contextual threat reasoning. If the system is operated offline, quota is exceeded, or API key is missing, the system gracefully degrades to `local_mock_rag()` which directly queries the PostgreSQL backend to generate formatted markdown threat briefs.
- **Why Avoided**: Relying purely on cloud LLMs was avoided because Electronic Warfare systems must remain functional in isolated, air-gapped operational environments without internet access.

---

## 4. Mathematical Physics & Simulation Engine Specification

The physics simulation engine (`ai_model/app.py` -> `/api/ml/simulate`) models aircraft mission survivability through ground-based radar detection networks.

```
+-----------------------------------------------------------------------------------+
|                              FLIGHT ROUTE SIMULATION                              |
+-----------------------------------------------------------------------------------+
                                          |
                        For Each Waypoint (lat, lng):
                                          |
    1. Distance Calculation (Haversine Formula)
       d = 2R * atan2(√a, √(1-a))
                                          v
    2. Effective Radar Range (Radar Range Equation)
       R_eff = (R_max * RCS^0.25) / √(1 + JammerFactor)
                                          v
    3. Line-of-Sight Horizon Check
       d_horizon = 3.57 * (√h_radar + √h_aircraft)
       If d > d_horizon => Apply Soft Horizon Attenuation (pd *= 0.1)
                                          v
    4. Signal-to-Noise Ratio (SNR) Calculation
       SNR = (R_eff / max(d, 0.1))^4 * 22.4
       With Jamming: SNR_eff = SNR / (1 + J/N)
                                          v
    5. Swerling 1 Target Detection Model (SciPy Incomplete Gamma)
       pd = pd_swerling1(npulses=10, SNR, threshold)
                                          v
    6. Cumulative Evade Probability
       P_evade = ∏ (1 - pd_i)
       P_detect_total = 1 - P_evade
+-----------------------------------------------------------------------------------+
```

### 4.1 Haversine Distance Formula
Computes the great-circle distance $d$ between aircraft waypoints $(lat_1, lon_1)$ and ground radar positions $(lat_2, lon_2)$:

$$a = \sin^2\left(\frac{\Delta lat}{2}\right) + \cos(lat_1) \cdot \cos(lat_2) \cdot \sin^2\left(\frac{\Delta lon}{2}\right)$$

$$c = 2 \cdot \text{atan2}\left(\sqrt{a}, \sqrt{1 - a}\right)$$

$$d = R \cdot c \quad \text{where } R = 6371.0 \text{ km}$$

### 4.2 Radar Range Equation (RCS & Jamming Scaling)
The standard radar detection range $R_{max}$ expands or contracts based on the aircraft's Radar Cross Section ($RCS$) and active self-protection jamming power ($JammerFactor$):

$$R_{eff} = \frac{R_{max} \cdot RCS^{0.25}}{\sqrt{1.0 + JammerFactor}}$$

### 4.3 Radar Line-of-Sight (LOS) Horizon Limit
Due to Earth's curvature, low-altitude aircraft can fly under the radar horizon. Assuming a ground radar antenna height $h_{ant} = 15\text{ m}$ and aircraft flight altitude $h_{ac}\text{ (in meters)}$:

$$d_{horizon} = 3.57 \cdot \left(\sqrt{h_{ant}} + \sqrt{h_{ac}}\right) \quad \text{(in km)}$$

If ground distance $d > d_{horizon}$, diffraction/refraction decay is applied ($P_d \leftarrow P_d \times 0.1$). Low-altitude clutter decay is also enforced for $h_{ac} < 50\text{ m}$ and $d > 30\text{ km}$.

### 4.4 Swerling 1 Target Fluctuating Detection Model
Radar target fluctuations follow a Swerling 1 distribution (scan-to-scan independence, pulse-to-pulse coherence). The Signal-to-Noise Ratio ($SNR$) follows an inverse fourth-power law:

$$SNR = \left(\frac{R_{eff}}{\max(d, 0.1)}\right)^4 \times 22.4$$

When active Electronic Countermeasures (ECM) are deployed, the Jammer-to-Noise ratio $J/N$ attenuates effective SNR:

$$J/N = JammerFactor \times \left(\frac{R_{max}}{\max(d, 0.1)}\right)^2$$

$$SNR_{effective} = \frac{SNR}{1.0 + J/N}$$

The Probability of Detection ($P_d$) across $N_{pulses} = 10$ and false alarm probability $P_{fa} = 10^{-6}$ is evaluated using SciPy's upper incomplete Gamma function $\gamma(a, x)$:

$$\text{temp\_sw1} = 1 + \frac{1}{N \cdot SNR}$$

$$\text{igf}_1 = \gamma(N - 1, V_T), \quad \text{igf}_2 = \gamma\left(N - 1, \frac{V_T}{\text{temp\_sw1}}\right)$$

$$P_d = 1 - \text{igf}_1 + (\text{temp\_sw1})^{N-1} \cdot \text{igf}_2 \cdot \exp\left(-\frac{V_T}{1 + N \cdot SNR}\right)$$

### 4.5 Cumulative Evade & Detection Probability
For a flight route passing $M$ active radar threat domes, the probability of evading all ground radars along the waypoint path is:

$$P_{evade} = \prod_{i=1}^{M} (1.0 - P_{d, i})$$

$$P_{detect\_cumulative} = 1.0 - P_{evade}$$

If $P_{detect\_cumulative} > 0.5$, the aircraft waypoint is flagged as **DETECTED BY ENEMY RADAR NETWORK**.

---

## 5. AI / ML Emitter Classification Pipeline

The AI Emitter Classifier (`ai_model/app.py` -> `/api/ml/classify`) identifies unknown radar emitters based on intercepted Radio Frequency (RF) parameters.

### 5.1 Dataset Generation (`ai_model/generate_dataset.py`)
- **Sample Size**: 3,300 synthetic signal emitter pulses (300 samples per radar across 11 target profiles).
- **Radar Profiles Seeded**:
  1. `AN/TPS-77` (L-Band, 1307.5 MHz, PRI 1000 $\mu s$, PW 6.0 $\mu s$, BW 2.4$^\circ$)
  2. `JY-27A` (VHF, 225.0 MHz, PRI 3000 $\mu s$, PW 50.0 $\mu s$, BW 6.0$^\circ$)
  3. `YLC-8E` (UHF, 650.0 MHz, PRI 2500 $\mu s$, PW 30.0 $\mu s$, BW 4.5$^\circ$)
  4. `Saab Erieye` (S-Band, 3000.0 MHz, PRI 500 $\mu s$, PW 10.0 $\mu s$, BW 3.0$^\circ$)
  5. `IBIS-150` (S-Band, 3000.0 MHz, PRI 800 $\mu s$, PW 8.0 $\mu s$, BW 3.2$^\circ$)
  6. `JY-26` (UHF, 650.0 MHz, PRI 2800 $\mu s$, PW 40.0 $\mu s$, BW 5.5$^\circ$)
  7. `JY-11B` (L-Band, 1500.0 MHz, PRI 900 $\mu s$, PW 5.0 $\mu s$, BW 2.8$^\circ$)
  8. `YLC-2V` (S-Band, 3000.0 MHz, PRI 1200 $\mu s$, PW 12.0 $\mu s$, BW 3.5$^\circ$)
  9. `KLJ-7A` (X-Band, 10000.0 MHz, PRI 200 $\mu s$, PW 2.0 $\mu s$, BW 1.5$^\circ$)
  10. `KLJ-10` (X-Band, 10000.0 MHz, PRI 150 $\mu s$, PW 1.5 $\mu s$, BW 1.2$^\circ$)
  11. `Type 1475` (X-Band, 10000.0 MHz, PRI 100 $\mu s$, PW 1.0 $\mu s$, BW 1.0$^\circ$)
- **Distribution Noise**: Gaussian normal variation (5% variance on Frequency, PRI, and Beam Width; 8% variance on Pulse Width).

### 5.2 Training & Hyperparameters (`ai_model/train_model.py`)
- **Algorithm**: `sklearn.ensemble.RandomForestClassifier`
- **Parameters**: `n_estimators=100`, `max_depth=12`, `random_state=42`.
- **Pre-processing**: `sklearn.preprocessing.StandardScaler` fit on 80/20 train-test stratified split.
- **Artifacts Saved**: `radar_classifier_model.joblib` (~950 KB) and `radar_scaler.joblib` (~1 KB).

### 5.3 Signal Noise & Impairment Simulation (TorchSig-inspired)
During inference, if the user adjusts the Signal-to-Noise Ratio (SNR) slider below $40.0\text{ dB}$, Gaussian measurement noise is dynamically added to simulate hardware receiver distortion:

$$\text{noise\_factor} = 10^{-\frac{SNR}{20.0}}$$

$$\text{freq}_{impaired} = \text{freq} + \mathcal{N}(0, 3.5 \times \text{noise\_factor})$$

$$\text{pri}_{impaired} = \text{pri} + \mathcal{N}(0, 250.0 \times \text{noise\_factor})$$

$$\text{pw}_{impaired} = \text{pw} + \mathcal{N}(0, 6.0 \times \text{noise\_factor})$$

$$\text{bw}_{impaired} = \text{bw} + \mathcal{N}(0, 2.0 \times \text{noise\_factor})$$

---

## 6. Critical Limitations, Security Vulnerabilities & Code Base Gaps

While the system is functionally complete for demonstration and prototyping, several critical technical gaps prevent immediate industrial deployment:

### 6.1 Security & Authentication Gaps
1. **Hardcoded Secret Key**: `JwtUtils.java` contains a hardcoded plain-text HMAC-SHA secret key (`mySecretKey128BitMinimunLengthForHMACSHAEncryptionKey!`).
2. **Over-Permissive Public Endpoints**: `SecurityConfig.java` permits public unauthenticated access to `/api/radars/**`, `/api/ew/**`, and `/api/ml/**` to simplify microservice testing.
3. **Plaintext Credentials**: `docker-compose.yml` and `application.yml` store PostgreSQL username and password (`postgres/postgres`) in plain text without environment vault secret injection.

### 6.2 Data Persistence & Database Gaps
1. **Startup Truncation**: `data.sql` executes `TRUNCATE TABLE radars RESTART IDENTITY CASCADE` every time Spring Boot boots (`spring.sql.init.mode=always`), wiping any custom radar assets added by operators via the GUI.
2. **Missing PostGIS Indexing**: Radar coordinates (`latitude`, `longitude`) are stored as scalar `DOUBLE PRECISION` numbers without spatial indices, preventing fast bounding-box spatial queries on large datasets.

### 6.3 AI / ML Model Limitations
1. **Synthetic Training Data**: Model trained on synthetic Gaussian distributions rather than empirical RF I/Q raw signal recordings.
2. **Low Feature Dimensionality**: Only 4 parameters (Frequency, PRI, Pulse Width, Beam Width) are evaluated. Modern EW receivers analyze PRF agility, stagger patterns, pulse modulation (LFM, FMCW, BPSK), scan rate, and antenna polarization.
3. **No Online / Active Learning**: The Random Forest model cannot ingest newly identified signals in real-time without manual retraining scripts.

### 6.4 Physics & Simulation Engine Gaps
1. **2D Planar Movement**: Mission simulator computes 2D planar Haversine distance; it does not evaluate 3D flight climb rates, dive angles, or aircraft banking dynamics.
2. **Flat Terrain Assumption**: Ignores Digital Elevation Models (DEM / SRTM elevation data). Terrain masking (flying in valleys to block radar line-of-sight) is not computed.
3. **Static RCS Assumption**: Aircraft Radar Cross Section is treated as a constant scalar value ($RCS = 5.0\text{ m}^2$) instead of a multi-directional azimuth/elevation RCS lookup matrix.

---

## 7. A-to-Z Industry Readiness Roadmap

To transition `FORMitis` into a production-grade defense software platform, the following multi-phase engineering roadmap must be executed:

```
Phase 1: Enterprise Security & Secrets Hardening
Phase 2: PostGIS & 3D Terrain Raytracing Engine
Phase 3: SigMF Raw I/Q Deep Learning Classifier
Phase 4: 6-DOF Aircraft Dynamics & Swerling 0-4 Physics
Phase 5: Air-Gapped Local LLM & Multi-Agent Tactical RAG
Phase 6: Microservice Scale, Kafka Stream & STOMP WebSockets
```

### Phase 1: Enterprise Security & Secrets Hardening
- **Dynamic Secrets Engine**: Integrate HashiCorp Vault or AWS Secrets Manager to inject database passwords and JWT signing keys at container startup.
- **Role-Based Access Control (RBAC)**: Enforce strict Spring Security authority checks on all `/api/ml/**`, `/api/radars/**`, and `/api/ew/**` endpoints.
- **mTLS & Encryption**: Enable mutual TLS (mTLS) with custom X.509 certificates for inter-microservice communication between Spring Boot and Flask.

### Phase 2: PostGIS & 3D Terrain Raytracing Engine
- **Spatial Database Migration**: Upgrade PostgreSQL to include the PostGIS extension (`geometry(Point, 4326)`). Add spatial R-Tree indices (`GIST`) for microsecond geospatial range queries.
- **SRTM Elevation Integration**: Ingest NASA Shuttle Radar Topography Mission (SRTM) 30m Digital Elevation Data.
- **Line-of-Sight Raytracing**: Implement 3D Bresenham raytracing between aircraft 3D position $(x, y, z)$ and radar antenna elevation to accurately simulate terrain shadowing.

### Phase 3: SigMF Raw I/Q Deep Learning Classifier
- **Signal Format Standard**: Ingest raw I/Q (In-phase / Quadrature) RF data following the SigMF (Signal Metadata Format) specification.
- **Deep Neural Architecture**: Replace Random Forest with a PyTorch 1D-CNN + Transformer architecture (TorchSig-compliant) to perform intra-pulse modulation classification (e.g., LFM chirp rate, BPSK phase codes).
- **Active Learning Pipeline**: Implement an automated MLOps pipeline (using MLflow or Kubeflow) to retrain signal models when unknown emitters are tagged by ELINT operators.

### Phase 4: Advanced Physics & Multi-Target Swerling 0-4 Simulation
- **Multi-Swerling Models**: Support Swerling 0 (non-fluctuating), Swerling 1 & 2 (Rayleigh target), and Swerling 3 & 4 (Ricean target) RCS fluctuation profiles.
- **Multi-Aspect RCS Patterns**: Replace scalar RCS with a 3D spherical RCS pattern matrix derived from electromagnetic field solver simulation data.
- **Advanced Electronic Countermeasures (ECM)**: Simulate Digital Radio Frequency Memory (DRFM) deception modes, including Range Gate Pull-Off (RGPO), Velocity Gate Pull-Off (VGPO), Cross-Eye Angle Jamming, and Chaff corridors.

### Phase 5: Air-Gapped Local LLM & Multi-Agent Tactical RAG
- **Local LLM Engine**: Replace cloud Gemini API with an on-premise local inference server running Ollama or vLLM hosting `DeepSeek-R1-Distill-Qwen-32B` or `Llama-3.3-70B-Instruct`.
- **Vector Database Integration**: Replace string-matching local RAG with Milvus or pgvector embedding search over classified EW doctrine manuals and radar technical datasheets.

### Phase 6: Microservices Infrastructure & Real-Time Telemetry
- **Orchestration**: Deploy stack on Kubernetes (K8s) using Helm charts with horizontal pod autoscaling (HPA).
- **Streaming Telemetry**: Integrate Apache Kafka for real-time ingestion of live ELINT receiver telemetry data streams.
- **Real-time Push**: Replace HTTP polling in the frontend chat interface with WebSocket STOMP messaging for streaming LLM threat responses.

---

## 8. Summary of File Structure & Key Code References

- [docker-compose.yml](file:///c:/Users/ADVIN/Desktop/Form/docker-compose.yml): Root multi-container orchestration file.
- [ai_model/app.py](file:///c:/Users/ADVIN/Desktop/Form/ai_model/app.py): Flask AI Engine (Random Forest classification, Swerling-1 physics simulation, Gemini/Local RAG).
- [ai_model/generate_dataset.py](file:///c:/Users/ADVIN/Desktop/Form/ai_model/generate_dataset.py): Synthetic 3,300 sample radar signal generator.
- [ai_model/train_model.py](file:///c:/Users/ADVIN/Desktop/Form/ai_model/train_model.py): Model training script producing joblib classifier and scaler artifacts.
- [demo/src/main/resources/data.sql](file:///c:/Users/ADVIN/Desktop/Form/demo/src/main/resources/data.sql): Seed database script for 11 regional Pakistan and China radars and countermeasures.
- [demo/src/main/java/com/example/demo/security/SecurityConfig.java](file:///c:/Users/ADVIN/Desktop/Form/demo/src/main/java/com/example/demo/security/SecurityConfig.java): Spring Security authentication configuration.
- [demo/src/main/java/com/example/demo/controller/MlController.java](file:///c:/Users/ADVIN/Desktop/Form/demo/src/main/java/com/example/demo/controller/MlController.java): REST API Proxy routing requests from frontend to Python AI engine.
- [frontend/src/components/MissionSimulator.jsx](file:///c:/Users/ADVIN/Desktop/Form/frontend/src/components/MissionSimulator.jsx): Tactical map Leaflet visualization and real-time flight path simulation component.
- [frontend/src/components/EmitterClassifier.jsx](file:///c:/Users/ADVIN/Desktop/Form/frontend/src/components/EmitterClassifier.jsx): AI Emitter Classifier UI with interactive HTML5 Oscilloscope canvas.
- [frontend/src/components/WhatsAppInterface.jsx](file:///c:/Users/ADVIN/Desktop/Form/frontend/src/components/WhatsAppInterface.jsx): Cyberpunk terminal UI for AI Threat Copilot chat.
