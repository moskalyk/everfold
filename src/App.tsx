import { useState, useEffect,useRef } from 'react'
import './App.css'
import stars from './assets/stars.8.json'

const width = 1500
const height = 750
        
function App() {
  const [planes, setPlanes] = useState<any>(null)
    const canvasRef: any = useRef<any>(null);
    const [dropdownPlanes, setDropdownPlanes] = useState<any>('everfolds planes')
    const [mag, setMag] = useState<number>(4)
    
    useEffect(() => {
        const canvas: any = document.getElementById("sky");
        const ctx: any = canvas.getContext("2d");
        
        
        ctx.rect(0, 0, width, height);
        ctx.fillStyle = "black";
        ctx.fill();
        
        ctx.setLineDash([5, 3]); // Set dashed lines: 5 pixels solid, 3 pixels gap
        // Draw edges on the image
        ctx.strokeStyle = 'purple'; // Edge color on image
        ctx.beginPath();
        ctx.moveTo(width/2,0);
        ctx.lineTo(width/2,height);
        ctx.stroke();
        
        ctx.setLineDash([5, 3]); // Set dashed lines: 5 pixels solid, 3 pixels gap
        // Draw edges on the image
        ctx.strokeStyle = 'purple'; // Edge color on image
        ctx.beginPath();
        ctx.moveTo(0,height/2);
        ctx.lineTo(width, height/2);
        ctx.stroke();
        console.log(Math.min(...stars.features.map(s => s.properties.mag)))

        stars.features.filter(m => m.properties.mag < mag).map(s => {
            s.geometry.coordinates[0]
            ctx.fillStyle = 'yellow'; // Node color on schematic
            ctx.beginPath();
            ctx.arc(s.geometry.coordinates[0]*width/180 + width/360, s.geometry.coordinates[1]*height/90 + height/180, 6-(s.properties.mag+1.45)/(8+1.45)*6, 0, 2 * Math.PI);
            ctx.fill();
        })
        
        planes && stars.features.filter(m => m.properties.mag < mag).filter(m => m.geometry.coordinates[0] <= planes/1500*180).map(e => {
            ctx.fillStyle = 'lightgrey'; // Node color on schematic
            ctx.beginPath();
            const shift = (- e.geometry.coordinates[0]*width/180 + width/180 * -1 + planes)
            const mirror = shift 
            
            
            ctx.arc(mirror + planes, e.geometry.coordinates[1]*height/90 + height/180, 6-(e.properties.mag+1.45)/(8+1.45)*6, 0, 2 * Math.PI);
            ctx.fill();
        })
        
    }, [planes, mag])
    
    const [widthClient, setWidth] = useState<number>(window.innerWidth);

    function handleWindowSizeChange() {
        setWidth(window.innerWidth);
    }
    useEffect(() => {
        window.addEventListener('resize', handleWindowSizeChange);
        return () => {
            window.removeEventListener('resize', handleWindowSizeChange);
        }
    }, []);
    
    const isMobile: any = widthClient <= 768;
    
    const handleClick = (e: any) => {
        if(dropdownPlanes == '1-axis'){
            
            const canvas = canvasRef.current;
            const rect = canvas.getBoundingClientRect();
            let x;
            if(isMobile){
                x = e.clientX/window.innerWidth*width - rect.left;
            } else {
                x = e.clientX - rect.left;
            }
            
            const ctx = canvas.getContext("2d");
            
            setPlanes(x)
            setTimeout(() => {
                    
                ctx.setLineDash([5, 10]); // Set dashed lines: 5 pixels solid, 3 pixels gap
                // Draw edges on the image
                ctx.strokeStyle = 'orange'; // Edge color on image
                ctx.beginPath();
                ctx.moveTo(x,0);
                ctx.lineTo(x,height);
                ctx.stroke();
            }, 0)
        }

    }
    
    useEffect(() => {}, [planes, dropdownPlanes, mag])

    return (
        <>  
            <div className="legend" style={{position: 'fixed', top: '10px', right: '20px', border: '1px solid black', padding: '20px', boxShadow: '10px 10px black' }}>
                <input disabled type="radio" id="html" name="fav_language" value="HTML"/>
                <label htmlFor="html">constellations</label>
                <input disabled type="radio" id="drawn" name="fav_language" value="HTML"/>
                <label htmlFor="drawn">drawn</label>
                <br></br>
                <br></br>
                <div className="dropdown">
                  <button className="dropbtn">{dropdownPlanes}</button>
                  <div className="dropdown-content">
                  <a href="#" onClick={() => setDropdownPlanes('1-axis')}>1-axis</a>
                  <a href="#" onClick={() => setDropdownPlanes('2-axis')}>2-axis (soon)</a>
                  </div>
                </div>
                <div style={{marginTop: '10px'}} className="slidecontainer">
                  <label style={{top: '-20px'}} htmlFor="myRange">magnitude</label>

                  <input style={{paddingTop: '0px'}} type="range" min="0" max="8" value={mag} className="slider" id="myRange" onInput={(e: any) => setMag(e.target.value)}/>
                </div>
            </div>
            <canvas id='sky' ref={canvasRef} width="1500" height="750" onMouseDown={handleClick}>
            </canvas>
        </>
    )
}

export default App
