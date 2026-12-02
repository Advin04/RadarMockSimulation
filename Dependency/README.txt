===========================================================
    EW & Radar Simulation System - Installation & Startup
===========================================================

This guide details how to setup and launch the project on any new system.
You can run this project using two methods:
METHOD A: Local Installation (Manual Setup)
METHOD B: Docker Deployment (Highly Recommended - Zero dependencies needed except Docker!)

===========================================================
METHOD A: LOCAL INSTALLATION (MANUAL SETUP)
===========================================================

STEP 1: INSTALL SYSTEM PREREQUISITES
------------------------------------
We have provided an automated script that uses the built-in Windows Package Manager (winget) to install all required software (Node.js, JDK 21, Python 3.10, and PostgreSQL).

1. Open the 'Form/dependency' folder.
2. Right-click the file 'install_prerequisites.bat' and select "Run as administrator".
3. The script will automatically download and install all prerequisites.
4. *Note:* During the PostgreSQL installation, a setup wizard will pop up. Please complete it, write down the password you set for the database, and let the installer finish.
5. Once the script finishes, **RESTART YOUR COMPUTER** to apply the environment system paths.


STEP 2: CREATE DATABASE AND CONFIGURE PASSWORDS
-----------------------------------------------
1. Open pgAdmin (or SQL Shell / psql) which was installed in Step 1.
2. Connect to your database server.
3. Open a Query Tool (or write in SQL Shell) and run this exact command to create the database:
   
   CREATE DATABASE registration;

4. Now, go to the project folder on the target system:
   Navigate to: 'demo/src/main/resources/'
5. Open the file 'application.properties' (or application.yml) in a text editor (like Notepad).
6. Find these two lines:
   
   spring.datasource.username=postgres
   spring.datasource.password=YOUR_POSTGRES_PASSWORD

7. Replace 'YOUR_POSTGRES_PASSWORD' with the actual password you set during the PostgreSQL installation in Step 1. Save and close the file.


STEP 3: RUN AUTOMATED PROJECT SETUP
-----------------------------------
1. Open the 'Form/dependency' folder.
2. Double-click the file named 'setup_environment.bat'.
3. This script will automatically download and install all React frontend dependencies and Python Flask virtual environment pip packages.
4. Wait for it to show "SETUP COMPLETED SUCCESSFULLY!" and press any key to close the window.


STEP 4: LAUNCH THE APPLICATION
------------------------------
1. In the 'Form/dependency' folder, double-click the file named 'launch_all.bat'.
2. It will automatically open 3 separate command windows running:
   - React Frontend Client (Port 5173)
   - Spring Boot Backend (Port 8081)
   - Flask AI & Math Engine (Port 5000)
3. Once the servers are started (usually takes 5-10 seconds), open your web browser and navigate to:
   
   http://localhost:5173


===========================================================
METHOD B: DOCKER DEPLOYMENT (PLUG & PLAY)
===========================================================
If the target computer has Docker Desktop installed, you do NOT need to install Java, Node.js, Python, or PostgreSQL. The entire stack will run inside isolated virtual containers.

STEP 1: LAUNCH THE CONTAINERS
-----------------------------
1. Make sure Docker Desktop is running on the computer.
2. Open Command Prompt (CMD) in the root 'Form' directory (where docker-compose.yml is located).
3. Run the following command to build and launch all containers:
   
   docker-compose up --build

4. Docker will download the base images, build the containers, and start the system. This might take a few minutes on the first run.

STEP 2: ACCESS THE APPLICATION
------------------------------
1. Once all containers show running logs in the console, open your browser and navigate to:
   
   http://localhost

   (Note: The frontend runs on standard port 80 under Docker, so you do not need to specify port 5173!).

STEP 3: STOPPING THE APPLICATION
--------------------------------
1. To stop the containers, press Ctrl+C in the command prompt, or run:
   
   docker-compose down
===========================================================
