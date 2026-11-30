import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { GardenPlot, WeatherData } from '../types';

interface ThreeDModelProps {
  gardenPlots: GardenPlot[];
  weather: WeatherData | null;
}

interface LabelInfo {
  id: string;
  text: string;
  targetObject: THREE.Object3D;
  offset: THREE.Vector3;
}

const ThreeDModel: React.FC<ThreeDModelProps> = ({ gardenPlots, weather }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<LabelInfo[]>([]);
  const labelElementsRef = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const gardenPlotsRef = useRef(gardenPlots);
  gardenPlotsRef.current = gardenPlots;
  const weatherRef = useRef(weather);
  weatherRef.current = weather;


  useEffect(() => {
    if (!mountRef.current) return;

    const mountNode = mountRef.current;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, mountNode.clientWidth / mountNode.clientHeight, 0.1, 1000);
    camera.position.set(5, 6, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);
    mountNode.appendChild(renderer.domElement);
    
    // --- Weather-dependent colors ---
    const weatherColors = {
        'Sunny': { bg: 0x87CEEB, light: 0xFFF8E7, ambient: 0.8 },
        'Partly Cloudy': { bg: 0xB0C4DE, light: 0xF0F8FF, ambient: 0.9 },
        'Cloudy': { bg: 0xB0C4DE, light: 0xD3D3D3, ambient: 1.0 },
        'Rainy': { bg: 0x708090, light: 0xAAAAAA, ambient: 1.1 },
        'Thunderstorm': { bg: 0x2F4F4F, light: 0x555555, ambient: 1.2 },
    };

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    // --- Controls ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 5;
    controls.maxDistance = 25;
    controls.maxPolarAngle = Math.PI / 2.1;

    // --- Materials ---
    const terracottaMaterial = new THREE.MeshStandardMaterial({ color: 0xD2691E, roughness: 0.8 });
    const soilDryMaterial = new THREE.MeshStandardMaterial({ color: 0x9B7653, roughness: 0.9 });
    const soilWetMaterial = new THREE.MeshStandardMaterial({ color: 0x5C4033, roughness: 0.7 });
    
    const plantHealthyMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22, side: THREE.DoubleSide });
    const plantUnhealthyMaterial = new THREE.MeshStandardMaterial({ color: 0x6B8E23, side: THREE.DoubleSide }); // Yellow-green

    const plasticBlueMaterial = new THREE.MeshStandardMaterial({ color: 0x0077be, roughness: 0.4 });
    const plasticGreyMaterial = new THREE.MeshStandardMaterial({ color: 0x888888 });
    const metalMaterial = new THREE.MeshStandardMaterial({ color: 0xC0C0C0, metalness: 0.8, roughness: 0.2 });
    const ledOffMaterial = new THREE.MeshStandardMaterial({ color: 0x555555 });
    const ledOnMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00, emissive: 0x00ff00, emissiveIntensity: 2 });
    const waterTubeMaterial = new THREE.MeshStandardMaterial({ color: 0x6495ED, transparent: true, opacity: 0.3 });
    const waterDropletMaterial = new THREE.MeshBasicMaterial({ color: 0x6495ED });
    
    // --- Environment ---
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x556B2F, side: THREE.DoubleSide }); // Dark Olive Green
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    scene.add(ground);

    // --- Rain Particle System ---
    const particleCount = 3000;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i+=3) {
        positions[i] = (Math.random() - 0.5) * 25; // x
        positions[i+1] = Math.random() * 15;        // y
        positions[i+2] = (Math.random() - 0.5) * 25; // z
    }
    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMaterial = new THREE.PointsMaterial({ color: 0xadd8e6, size: 0.06, transparent: true, opacity: 0.6 });
    const rain = new THREE.Points(particles, particleMaterial);
    rain.visible = false;
    scene.add(rain);

    // --- Lightning ---
    const lightningLight = new THREE.PointLight(0xccccff, 0, 100);
    scene.add(lightningLight);
    let lastLightningFlash = 0;


    const controllerBox = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 1.2), plasticBlueMaterial);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), ledOffMaterial);
    led.position.set(0.25, 0.15, 0.4);
    controllerBox.add(led);
    controllerBox.position.set(0, 0.15, 2.5);
    scene.add(controllerBox);
    
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), plasticGreyMaterial);
    pump.position.set(0, 0.3, -2.5);
    scene.add(pump);
    
    // --- Garden Plots ---
    const plots: any[] = [];
    const plotPositions = [
        { x: -2, z: -2 }, { x: 2, z: -2 },
        { x: -2, z: 2 }, { x: 2, z: 2 }
    ];
    
    const plantCreators = [
        () => {
            const plantGroup = new THREE.Group();
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), plantHealthyMaterial.clone());
            stem.position.y = 0.6;
            plantGroup.add(stem);
            for (let i = 0; i < 5; i++) {
                const leafGeometry = new THREE.SphereGeometry(0.25, 8, 6);
                leafGeometry.scale(1, 0.2, 1.5);
                const leaf = new THREE.Mesh(leafGeometry, plantHealthyMaterial.clone());
                leaf.position.y = 0.6 + Math.random() * 0.6;
                leaf.position.x = (Math.random() - 0.5) * 0.3;
                leaf.rotation.z = (Math.random() - 0.5) * Math.PI;
                leaf.rotation.y = Math.random() * Math.PI;
                plantGroup.add(leaf);
            }
            return plantGroup;
        },
        () => {
            const plantGroup = new THREE.Group();
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), plantHealthyMaterial.clone());
            stem.position.y = 0.8;
            plantGroup.add(stem);
            for (let i = 0; i < 3; i++) {
                const leafGeometry = new THREE.SphereGeometry(0.2, 8, 6);
                leafGeometry.scale(1, 0.15, 1.2);
                const leaf = new THREE.Mesh(leafGeometry, plantHealthyMaterial.clone());
                leaf.position.y = 1.2 + Math.random() * 0.4;
                leaf.rotation.z = (Math.random() - 0.5) * Math.PI;
                leaf.rotation.y = Math.random() * Math.PI;
                plantGroup.add(leaf);
            }
            return plantGroup;
        },
        () => {
            const plantGroup = new THREE.Group();
            for (let i = 0; i < 8; i++) {
                const leafGeometry = new THREE.ConeGeometry(0.2, 0.8, 6);
                const leaf = new THREE.Mesh(leafGeometry, plantHealthyMaterial.clone());
                leaf.position.y = 0.4;
                leaf.rotation.z = (Math.random() - 0.5) * 1.5;
                leaf.rotation.x = (Math.random() - 0.5) * 1.5;
                leaf.rotation.y = Math.random() * Math.PI * 2;
                plantGroup.add(leaf);
            }
            return plantGroup;
        },
        () => {
            const plantGroup = new THREE.Group();
             for (let i = 0; i < 12; i++) {
                const leafGeometry = new THREE.SphereGeometry(0.2, 8, 6);
                leafGeometry.scale(1, 0.5, 1);
                const leaf = new THREE.Mesh(leafGeometry, plantHealthyMaterial.clone());
                const angle = (i / 12) * Math.PI * 2;
                const radius = 0.3 + Math.random() * 0.2;
                leaf.position.set(Math.cos(angle) * radius, 0.2 + Math.random() * 0.4, Math.sin(angle) * radius);
                leaf.rotation.y = Math.random() * Math.PI;
                plantGroup.add(leaf);
            }
            return plantGroup;
        }
    ];

    plotPositions.forEach((pos, i) => {
        const plotGroup = new THREE.Group();
        plotGroup.position.set(pos.x, 0, pos.z);

        const pot = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.8, 1.5, 32), terracottaMaterial);
        pot.position.y = 0.75;
        plotGroup.add(pot);

        const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 32), soilDryMaterial.clone());
        soil.position.y = 1.45;
        plotGroup.add(soil);

        const createPlant = plantCreators[i % plantCreators.length];
        const plant = createPlant();
        plant.position.y = 1.5;
        plotGroup.add(plant);
        
        const sensorHead = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.15), plasticGreyMaterial);
        const prong1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8, 0.04), metalMaterial);
        prong1.position.set(-0.1, -0.4, 0);
        const prong2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8, 0.04), metalMaterial);
        prong2.position.set(0.1, -0.4, 0);
        sensorHead.add(prong1, prong2);
        sensorHead.position.set(0, 1.5, -0.6);
        plotGroup.add(sensorHead);
        
        const tubeCurve = new THREE.CatmullRomCurve3([
            pump.position.clone().add(new THREE.Vector3(0, 0.1, 0)),
            new THREE.Vector3(pos.x * 0.5, 1.5, pos.z * 0.5),
            new THREE.Vector3(pos.x, 1.6, pos.z),
        ]);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 20, 0.03, 8, false), waterTubeMaterial);
        scene.add(tube);
        
        const droplets = [];
        for (let j = 0; j < 10; j++) {
            const droplet = new THREE.Mesh(new THREE.SphereGeometry(0.04, 4, 4), waterDropletMaterial);
            droplet.visible = false;
            scene.add(droplet);
            droplets.push(droplet);
        }

        plots.push({
            meshes: { pot, soil, plant, sensor: sensorHead },
            tubeCurve,
            droplets,
            activeDroplets: 0,
        });
        scene.add(plotGroup);
    });

    labelsRef.current = [
        { id: 'controller', text: 'AI Controller', targetObject: controllerBox, offset: new THREE.Vector3(0, 0.5, 0) },
        { id: 'pump', text: 'Water Pump', targetObject: pump, offset: new THREE.Vector3(0, 0.5, 0) },
        { id: 'sensor', text: 'Multi-Sensor', targetObject: plots[0].meshes.sensor, offset: new THREE.Vector3(0, 0.3, 0) }
    ];

    const clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      const latestPlotsData = gardenPlotsRef.current;
      const latestWeather = weatherRef.current;
      
      let isAnyWatering = false;
      
      // --- Update weather effects ---
      if(latestWeather) {
        const colors = weatherColors[latestWeather.condition] || weatherColors['Sunny'];
        scene.background = new THREE.Color(colors.bg);
        directionalLight.color.set(colors.light);
        ambientLight.intensity = colors.ambient;
        
        const isRaining = latestWeather.condition === 'Rainy' || latestWeather.condition === 'Thunderstorm';
        rain.visible = isRaining;
        
        if (isRaining) {
            const positions = rain.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] -= 0.2; // Fall speed
                if (positions[i + 1] < 0) {
                    positions[i + 1] = 15; // Reset to top
                }
            }
            rain.geometry.attributes.position.needsUpdate = true;
        }

        if (latestWeather.condition === 'Thunderstorm') {
            const timeSinceLastFlash = elapsedTime - lastLightningFlash;
            // Trigger if it's been at least 2 seconds and a random chance passes
            if (timeSinceLastFlash > 2 && Math.random() > 0.97) {
                 lightningLight.position.set((Math.random() - 0.5) * 30, 10 + Math.random() * 5, (Math.random() - 0.5) * 30);
                 lightningLight.intensity = 4; // Brighter flash
                 lastLightningFlash = elapsedTime;
            }
        }
        // Always run the fade effect for lightning
        lightningLight.intensity = Math.max(0, lightningLight.intensity - 0.15); // Faster fade

      } else {
        scene.background = new THREE.Color(weatherColors['Sunny'].bg);
        rain.visible = false;
        lightningLight.intensity = 0;
      }


      plots.forEach((plot, index) => {
        const plotData = latestPlotsData[index];
        if (!plotData) return;

        isAnyWatering = isAnyWatering || plotData.isWatering;
        
        const moistureRatio = plotData.moisture / 100;
        plot.meshes.soil.material.color.lerpColors(soilDryMaterial.color, soilWetMaterial.color, moistureRatio);
        
        const healthRatio = Math.max(0, plotData.health - 50) / 50;
        plot.meshes.plant.children.forEach((child: THREE.Object3D) => {
            if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
                child.material.color.lerpColors(plantUnhealthyMaterial.color, plantHealthyMaterial.color, healthRatio);
            }
        });
        
        plot.meshes.plant.children.forEach((child: THREE.Object3D, i: number) => {
            if (child instanceof THREE.Mesh) {
                child.rotation.z = Math.sin(elapsedTime * 0.7 + plotData.id * 2 + i) * 0.1;
                child.rotation.x = Math.cos(elapsedTime * 0.5 + plotData.id * 2 + i) * 0.05;
            }
        });

        plot.meshes.plant.scale.setScalar(plotData.growthFactor);
        
        if (plotData.isWatering && plot.activeDroplets < plot.droplets.length && Math.random() > 0.7) {
            plot.droplets[plot.activeDroplets].visible = true;
            plot.droplets[plot.activeDroplets].userData.t = 0;
            plot.activeDroplets++;
        } else if (!plotData.isWatering && plot.activeDroplets > 0) {
            plot.droplets.forEach((d: THREE.Mesh) => d.visible = false);
            plot.activeDroplets = 0;
        }

        for (let i = 0; i < plot.activeDroplets; i++) {
            const d = plot.droplets[i];
            if (d.visible) {
                d.userData.t = (d.userData.t + 0.02) % 1;
                plot.tubeCurve.getPointAt(d.userData.t, d.position);
            }
        }
      });
      
      led.material = isAnyWatering ? ledOnMaterial : ledOffMaterial;
      
      labelsRef.current.forEach(labelInfo => {
        const labelDiv = labelElementsRef.current[labelInfo.id];
        if (labelDiv) {
            const targetPosition = new THREE.Vector3();
            labelInfo.targetObject.getWorldPosition(targetPosition);
            targetPosition.add(labelInfo.offset);
            targetPosition.project(camera);

            const x = (targetPosition.x * 0.5 + 0.5) * mountNode.clientWidth;
            const y = (targetPosition.y * -0.5 + 0.5) * mountNode.clientHeight;

            labelDiv.style.transform = `translate(-50%, -50%)`;
            labelDiv.style.left = `${x}px`;
            labelDiv.style.top = `${y}px`;
            labelDiv.style.display = targetPosition.z > 1 ? 'none' : 'block';
        }
      });
      
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
        if (!mountNode) return;
        renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
        camera.aspect = mountNode.clientWidth / mountNode.clientHeight;
        camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if(mountNode && renderer.domElement) {
        mountNode.removeChild(renderer.domElement);
      }
      scene.traverse(object => {
          if (object instanceof THREE.Mesh) {
              object.geometry.dispose();
              if (Array.isArray(object.material)) {
                  object.material.forEach(material => material.dispose());
              } else {
                  object.material.dispose();
              }
          }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <section id="3d-demo" className="py-20">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Interactive Smart Garden Simulation</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mt-4 max-w-3xl mx-auto">
            Explore the dynamic 3D simulation of your smart garden. Watch as it responds to live weather conditions, conserves water, and nurtures your plants.
          </p>
        </div>
        <div 
          className="relative max-w-5xl mx-auto rounded-lg shadow-xl"
          style={{ height: '70vh', minHeight: '500px' }}
        >
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing rounded-lg overflow-hidden" />
          <div className="absolute top-4 left-4 grid grid-cols-2 sm:grid-cols-4 gap-4 p-2 bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm rounded-lg shadow-md">
            {gardenPlots.sort((a,b) => a.id - b.id).map(plot => (
              <div key={plot.id} className="text-center px-2">
                <div className="font-bold text-sm text-gray-700 dark:text-gray-200">Plot {plot.id} ({plot.plantType.slice(0,4)})</div>
                 <div className="flex justify-around items-center">
                    <div className={`text-md font-semibold transition-colors ${plot.health > 80 ? 'text-green-600' : plot.health > 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {Math.round(plot.health)}% 
                        <span className="block text-xs font-normal">Health</span>
                    </div>
                    <div className={`text-md font-semibold transition-colors ${plot.moisture < 30 ? 'text-amber-600' : 'text-blue-500'}`}>
                        {Math.round(plot.moisture)}% 
                        <span className="block text-xs font-normal">Moisture</span>
                    </div>
                 </div>
              </div>
            ))}
          </div>
           {labelsRef.current.map(label => (
            <div
              key={label.id}
              ref={el => { labelElementsRef.current[label.id] = el; }}
              className="absolute bg-black/60 text-white text-xs px-2 py-1 rounded-md pointer-events-none whitespace-nowrap"
              style={{ top: -1000, left: -1000, willChange: 'transform' }}
            >
              {label.text}
            </div>
           ))}
        </div>
      </div>
    </section>
  );
};

export default ThreeDModel;