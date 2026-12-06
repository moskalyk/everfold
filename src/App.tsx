import { useState, useEffect,useRef } from 'react'
import './App.css'
import stars from './assets/stars.8.json'
import cl from './assets/constellations.lines.json'

const width = 1500
const height = 750
var dbl = false
var rightClick = false

function App() {
  const [planes, setPlanes] = useState<any>(null)
  const [planesY, setPlanesY] = useState<any>(null)
    const canvasRef: any = useRef<any>(null);
    const [dropdownPlanes, setDropdownPlanes] = useState<any>('everfolds planes')
    const [view, setView] = useState<any>(0)
    const [feed, setFeed] = useState<any>([])
    const [axis1, setAxis1] = useState<any>(false);
    const [axis2, setAxis2] = useState<any>(true);
    const [points, setPoints] = useState<any>([])
    const [valueFrom, setValueFrom] = useState<number>(2)
    const [valueTo, setValueTo] = useState<number>(4)
    const [drawConstellations, setDrawConstellations] = useState<boolean>(false)
    const [canSaveAxis, setCanSaveAxis] = useState<any>(false)
    const [canDelete, setCanDelete] = useState<any>(false)
    
    useEffect(() => {
        if(drawConstellations){
            const canvas: any = document.getElementById("sky");
            const ctx: any = canvas.getContext("2d");
            cl.features.map((cl) => {
                for(let i = 0; i < cl.geometry.coordinates.length; i++){
                    for(let j = 0; j < cl.geometry.coordinates[i].length - 1; j ++){
                        ctx.setLineDash([5, 0]); // Set dashed lines: 5 pixels solid, 3 pixels gap
                        ctx.strokeStyle = 'blue'; // Edge color on image
                        ctx.beginPath();
                        if(Math.abs((cl.geometry.coordinates[i][j][0]+180)/360*1500-(cl.geometry.coordinates[i][j+1][0]+180)/360*1500) < 400){
                            ctx.moveTo((cl.geometry.coordinates[i][j][0]+180)/360*1500,750-(cl.geometry.coordinates[i][j][1]+90)/180*750);
                            ctx.lineTo((cl.geometry.coordinates[i][j+1][0]+180)/360*1500,750-(cl.geometry.coordinates[i][j+1][1]+90)/180*750);
                            ctx.stroke();
                        }
                    }

                }
            })
        }
    }, [drawConstellations])
    
    const draw = () => {
        if(localStorage.getItem('drawn-array:count')){
            for(let j = 0; (j < Number(localStorage.getItem('drawn-array:count'))) && localStorage.getItem('drawn-array:'+j); j++){
               const getDrawn: any = JSON.parse(localStorage.getItem(('drawn-array:'+j)) as any).con
               getDrawn.map((gd: any) => {
                const canvas = canvasRef.current;
                const ctx: any = canvas.getContext("2d");
                   for(let i = 0; i < gd.length-1;i++){
                    ctx.setLineDash([5, 0]);

                    ctx.strokeStyle = 'aqua'; // Edge color on image
                    ctx.beginPath();
                    ctx.moveTo(gd[i][0],gd[i][1]);
                    ctx.lineTo(gd[i+1][0],gd[i+1][1]);
                    ctx.stroke();
                   }
               })
           }
        }
    }
    
    const [reset, setReset] = useState<number>(0);
    
    useEffect(() => {
        if(view == 0){
                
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

            stars.features.filter(m => m.properties.mag >= valueFrom).filter(m => m.properties.mag < valueTo).map(s => {
                s.geometry.coordinates[0]
                ctx.fillStyle = 'yellow'; // Node color on schematic
                ctx.beginPath();
                ctx.arc(s.geometry.coordinates[0]*width/180 + width/360, s.geometry.coordinates[1]*height/90 + height/180, 6-(s.properties.mag+1.45)/(8+1.45)*6, 0, 2 * Math.PI);
                ctx.fill();
            })
            
            planes && stars.features.filter(m => m.properties.mag >= valueFrom).filter(m => m.properties.mag < valueTo).filter(m => m.geometry.coordinates[0] <= planes/1500*180).map(e => {
                ctx.fillStyle = 'lightgrey'; // Node color on schematic
                ctx.beginPath();
                const shift = (- e.geometry.coordinates[0]*width/180 + width/180 * -1 + planes)
                const mirror = shift 
                
                
                ctx.arc(mirror + planes, e.geometry.coordinates[1]*height/90 + height/180, 6-(e.properties.mag+1.45)/(8+1.45)*6, 0, 2 * Math.PI);
                ctx.fill();
            })
            
                // console.log(planesY/height*90)
            planesY && stars.features.filter(m => m.properties.mag >= valueFrom).filter(m => m.properties.mag < valueTo).filter(m => m.geometry.coordinates[1] >= planesY/height*90).map(e => {
                ctx.fillStyle = 'hotpink'; // Node color on schematic
                ctx.beginPath();
                const shift = -(e.geometry.coordinates[1]*height/90) + planesY + height/90 * -1
                const mirror = shift 
                
                ctx.arc((e.geometry.coordinates[0]*width/180 + width/180), mirror+planesY, 6-(e.properties.mag+1.45)/(8+1.45)*6, 0, 2 * Math.PI);
                ctx.fill();
            })

        }

    }, [planes, view, valueFrom, valueTo, planesY, reset])
    
    const resetSky = () => {
        setReset(prevReset => prevReset+1)
    }
    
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
        if(canDelete) {
             const canvas = canvasRef.current;
                const rect = canvas.getBoundingClientRect();
                let x;
                let y 

                if(isMobile){
                    x = e.clientX/window.innerWidth*width - rect.left;
                    y = e.clientY/window.innerWidth*height - rect.top;
                } else {
                    x = e.clientX - rect.left;
                    y = e.clientY - rect.top;

                }
            let getDrawnCount: any = localStorage.getItem('drawn-array:count')

            for(let j = 0; (j < Number(getDrawnCount)) && localStorage.getItem('drawn-array:'+j); j++){
                const co: any = JSON.parse(localStorage.getItem('drawn-array:'+j) as any)
                co.con.map((c: any) => {
                    c.map((_: any) => {
                        if(Math.abs(_[0] - x) <= 50 && Math.abs(_[1] - y) <= 50 ){
                            localStorage.setItem('drawn-array:'+j, JSON.stringify({con: [], story: null}))
                        }
                    })
                })
            }
            resetSky()
            setTimeout(() => {
                draw()
            }, 10)
        }
        
    !canDelete && setTimeout(()=> {
        if(e.detail ==2) {
            rightClick = true
            dbl = true;setPoints([]);setNewConst([...newConst, points]);setTimeout(() => {dbl = false;}, 1000);
        }
        
        if(e.detail == 2) {dbl=true;rightClick = true}
            setTimeout(() => {
                if(e.detail != 2) {
                    if(dbl == false && axis1 == false){
                        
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
                            setAxis1(true)
                            setCanSaveAxis(true)
                        }, 10)
                    }
                    
                    else if(dbl == false && axis2 == false){
                        const canvas = canvasRef.current;
                        const rect = canvas.getBoundingClientRect();
                        
                        let y;
                        if(isMobile){
                            y = e.clientX/window.innerWidth*width - rect.left;
                        } else {
                            y = e.clientY - rect.top;
                        }
                        
                        const ctx = canvas.getContext("2d");
                        
                        setPlanesY(y)
                        setTimeout(() => {
                                
                            ctx.setLineDash([5, 10]); // Set dashed lines: 5 pixels solid, 3 pixels gap
                            // Draw edges on the image
                            ctx.strokeStyle = 'orange'; // Edge color on image
                            ctx.beginPath();
                            ctx.moveTo(planes,0);
                            ctx.lineTo(planes,height);
                            ctx.stroke();
                            
                            // Draw edges on the image
                            ctx.strokeStyle = 'orange'; // Edge color on image
                            ctx.beginPath();
                            ctx.moveTo(0,y);
                            ctx.lineTo(width,y);
                            ctx.stroke();
                            setAxis2(true)
                        }, 10)
                    }
                    else if(dbl==false && axis1){
                        let getDrawnCount: any = localStorage.getItem('drawn-array:count')
                        
                        if(!getDrawnCount){
                            localStorage.setItem('drawn-array:count', String(0))
                            getDrawnCount = 0
                        }
                       
                        const canvas = canvasRef.current;
                        const ctx: any = canvas.getContext("2d");
                        const rect = canvas.getBoundingClientRect();
                        let x;
                        const y = e.clientY - rect.top;
                         
                        if(isMobile){
                            x = e.clientX/window.innerWidth*width - rect.left;
                        } else {
                            x = e.clientX - rect.left;
                        }
                        
                        setPoints([...points, [x,y]])
                        let tempPoints = [...points, [x,y]]
                                        
                         if(rightClick == true){
                            setPoints([])
                            rightClick = false
                        }
                        if(tempPoints.length > 1){
                            // Draw edges on the image
                            ctx.setLineDash([5, 0]); // Set dashed lines: 5 pixels solid, 3 pixels gap
                            ctx.strokeStyle = 'aqua'; // Edge color on image
                            ctx.beginPath();
                            ctx.moveTo(tempPoints[tempPoints.length-1][0],tempPoints[tempPoints.length-1][1]);
                            ctx.lineTo(tempPoints[tempPoints.length-2][0],tempPoints[tempPoints.length-2][1]);
                            ctx.stroke();
                        }
                    }
                } else {
                    dbl = false
                }
            }, 0)
            if(e.detail ==2) {
                rightClick= false
            }
        }, 500)
    }
    
    const [listOfPasses, setPasses] = useState<any>([])
    
    const [select, setSelect] = useState<string>('')
    const [colorSelect, setColorSelect] = useState<string>('')
    const [newConst, setNewConst] = useState<any>([])
    
    useEffect(() => {
        const constellationsArray: any = []

        if(localStorage.getItem('drawn-axis:count')){
            for(let j = 0; (j < Number(localStorage.getItem('drawn-axis:count'))) && localStorage.getItem('drawn-axis:'+j); j++){
                const getAxisX: any = JSON.parse(localStorage.getItem(('drawn-axis:'+j)) as any).planeX
                const getAxisY: any = JSON.parse(localStorage.getItem(('drawn-axis:'+j)) as any).planeY
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = 1500; // Adjusted width for the network only
                tempCanvas.height = 750;
                const ctx: any = tempCanvas.getContext('2d');

               if(getAxisX){
                    ctx.setLineDash([5, 10]); 
                    ctx.strokeStyle = 'orange'; // Edge color on image
                    ctx.beginPath();
                    ctx.moveTo(getAxisX,0);
                    ctx.lineTo(getAxisX,height);
                    ctx.stroke();
               }

               if(getAxisY){
                    ctx.setLineDash([5, 10]); 
                    ctx.strokeStyle = 'orange'; // Edge color on image
                    ctx.beginPath();
                    ctx.moveTo(0,getAxisY);
                    ctx.lineTo(width,getAxisY);
                    ctx.stroke();
               }
               
                const imageURI = tempCanvas.toDataURL("image/png");
                constellationsArray.push({image: imageURI, content: null})
            }
         }
     
        if(localStorage.getItem('drawn-array:count')){

            for(let j = 0; (j < Number(localStorage.getItem('drawn-array:count'))) && localStorage.getItem('drawn-array:'+j); j++){
                    
                const getDrawn: any = JSON.parse(localStorage.getItem(('drawn-array:'+j)) as any).con
                const story: any = JSON.parse(localStorage.getItem(('drawn-array:'+j)) as any).story

                getDrawn.map((nc: any) => {
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = 1500;
                    tempCanvas.height = 750;
                    const ctx: any = tempCanvas.getContext('2d');
                    
                    for(let i = 0; i < nc.length-1;i++){
                        ctx.setLineDash([5, 0]); 
                        ctx.strokeStyle = 'aqua'; // Edge color on image
                        ctx.beginPath();
                        ctx.moveTo(nc[i][0],nc[i][1]);
                        ctx.lineTo(nc[i+1][0],nc[i+1][1]);
                        ctx.stroke();
                    }
                   
                    const imageURI = tempCanvas.toDataURL("image/png");
                    constellationsArray.push({image: imageURI, content: story})
                })
             }

            setTimeout(() => {
                const feedArray = constellationsArray.map((f: any) => {
                    return <div className='square'>
                                <div className='everfold-indicator' style={{position: 'relative', top: '5px', left: '-480px', cursor: 'pointer', fontSize: '30px'}} onClick={() => setView(0)}>◍</div>
                                <div>
                                    <img src={f.image} width="1000px" height='500px' style={{marginTop: '-26px'}}/>
                                    <p>{f.content}</p>
                                </div>
                            </div>
                })
                setFeed(feedArray)
                const passes = ['~william', '~morgan']
                setPasses(passes.map(p => <li onClick={() => setSelect(p)}>{p}</li>)        )
            }, 100)

        }

    }, [view])

    const [canSave, setCanSave] = useState(false)
    const [time, setTime] = useState<any>(null)
    const [duration, setDuration] = useState<any>(null)

    useEffect(() => {
        if(points.length > 0){
            setCanSave(true)
        }
    }, [planes, dropdownPlanes, view, listOfPasses, select, colorSelect, axis1, points, canSaveAxis])
    
    const [showDrawn, setShowDrawn] = useState<boolean>(false)
    
    
    useEffect(() => {
        draw()
    }, [showDrawn])
    
    const [saving, setSaving] = useState<any>(false)
    const [story, setStory] = useState<any>(null)
    
    useEffect(() => {
        if(saving){
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvasRef.current.width; // Adjusted width for the network only
            tempCanvas.height = canvasRef.current.height;
            const ctx: any = tempCanvas.getContext('2d');
            
            newConst.map((nc: any) => {
                for(let i = 0; i < nc.length-1; i++) {
                    ctx.setLineDash([5, 0]); // Set dashed lines: 5 pixels solid, 3 pixels gap
                    ctx.strokeStyle = 'aqua'; // Edge color on image
                    ctx.beginPath();
                    ctx.moveTo(nc[i][0],nc[i][1]);
                    ctx.lineTo(nc[i+1][0],nc[i+1][1]);
                    ctx.stroke();
                }
            })
            
            localStorage.setItem('drawn-array:'+localStorage.getItem('drawn-array:count'), JSON.stringify({story: story, con: newConst, time: time, duration: duration}));localStorage.setItem('drawn-array:count', String(Number(localStorage.getItem('drawn-array:count'))+1));
                
            setSaving(false)
        }
        
    }, [saving, newConst, time, duration])
    
    useEffect(() => {

        function controlFromSlider(fromSlider: any, toSlider: any) {
          const [from, to] = getParsed(fromSlider, toSlider);
          fillSlider(fromSlider, toSlider, '#C6C6C6', '#25daa5', toSlider);
          if (from > to) {
                    setValueTo(to)

          } else {
                  setValueFrom(from)
          }
        }

        function controlToSlider(fromSlider: any, toSlider: any) {
          const [from, to] = getParsed(fromSlider, toSlider);
          fillSlider(fromSlider, toSlider, '#C6C6C6', '#25daa5', toSlider);
          setToggleAccessible(toSlider);
          if (from <= to) {
            setValueTo(to)
          } else {
                      setValueFrom(from)

          }
        }

        function getParsed(currentFrom: any, currentTo: any) {
          const from = parseInt(currentFrom.value, 10);
          const to = parseInt(currentTo.value, 10);
          return [from, to];
        }

        function fillSlider(from: any, to: any, sliderColor: any, rangeColor: any, controlSlider: any) {
            const rangeDistance = to.max-to.min;
            const fromPosition = from.value - to.min;
            const toPosition = to.value - to.min;
            controlSlider.style.background = `linear-gradient(
              to right,
              ${sliderColor} 0%,
              ${sliderColor} ${(fromPosition)/(rangeDistance)*100}%,
              ${rangeColor} ${((fromPosition)/(rangeDistance))*100}%,
              ${rangeColor} ${(toPosition)/(rangeDistance)*100}%, 
              ${sliderColor} ${(toPosition)/(rangeDistance)*100}%, 
              ${sliderColor} 100%)`;
        }

        function setToggleAccessible(currentTarget: any) {
          const toSlider: any = document.querySelector('#toSlider');
          if (Number(currentTarget.value) <= 0 ) {
            toSlider.style.zIndex = 2;
          } else {
            toSlider.style.zIndex = 0;
          }
        }

        const fromSlider: any = document.querySelector('#fromSlider');
        const toSlider: any = document.querySelector('#toSlider');
        fillSlider(fromSlider, toSlider, '#C6C6C6', '#25daa5', toSlider);
        setToggleAccessible(toSlider);

        fromSlider.oninput = () => controlFromSlider(fromSlider, toSlider);
        toSlider.oninput = () => controlToSlider(fromSlider, toSlider);
    }, [canSave, showDrawn, valueFrom, valueTo])
    
    const saveAxis = () => {
        if(!localStorage.getItem('drawn-axis:count')){
            localStorage.setItem('drawn-axis:count', String(0))
        }
        
        localStorage.setItem('drawn-axis:'+localStorage.getItem('drawn-axis:count'), JSON.stringify({planeX: planes, planeY: planesY}));localStorage.setItem('drawn-axis:count', String(Number(localStorage.getItem('drawn-axis:count'))+1));
    }
    
    useEffect(() => {}, [time])
    
    const wait = (ms: number) => new Promise((res) => setTimeout(res,ms))
    
    const play = async () => {
        resetSky()

        if(localStorage.getItem('drawn-array:count')){
            for(;;){
                for(let j = 0; (j < Number(localStorage.getItem('drawn-array:count'))) && localStorage.getItem('drawn-array:'+j); j++){
                    const getDrawn: any = JSON.parse(localStorage.getItem(('drawn-array:'+j)) as any).con
                    const timeOfConst: any = JSON.parse(localStorage.getItem(('drawn-array:'+j)) as any).time
                    const durationOfConst: any = Number(JSON.parse(localStorage.getItem(('drawn-array:'+j)) as any).duration)
                    
                    if(!getDrawn || !timeOfConst || !durationOfConst) break;
                    
                    const hours = Number(timeOfConst.split(':')[0])
                    const minutes = Number(timeOfConst.split(':')[1])
                    
                    const currentHours = new Date().getHours()
                    const currentMinutes = new Date().getMinutes()
                    
                    const d1 = new Date();
                    d1.setHours(hours);
                    d1.setMinutes(minutes);
                    
                    function addMinutes(date: any, minutes: number) {
                        return new Date(date.getTime() + minutes*60000);
                    }
                    
                    const d2 = addMinutes(d1, duration);
                    
                    if(d1.getTime() <= d2.getTime() && ((new Date()).getTime()-1) <=  d1.getTime()){
                        setTimeout(() => {
                            getDrawn.map((gd: any) => {
                            const canvas = canvasRef.current;
                            const ctx: any = canvas.getContext("2d");
                               for(let i = 0; i < gd.length-1;i++){
                                ctx.setLineDash([5, 0]);
                                ctx.strokeStyle = 'aqua'; // Edge color on image
                                ctx.beginPath();
                                ctx.moveTo(gd[i][0],gd[i][1]);
                                ctx.lineTo(gd[i+1][0],gd[i+1][1]);
                                ctx.stroke();
                               }
                            })
                        }, 10)
                    } 
                }
                await wait(10000)
            }
        }
    }
    
    useEffect(() => {}, [canDelete])
    
    return (
        <>  
            <div style={{position: 'fixed', top: '40px', left: '60px'}}>
                <div className='header-profile'>{select} <br></br><br></br></div>
                <div className='header' onClick={() => setView(1)}>profile</div>
                <div className='header' onClick={() => setView(2)}>feed</div>
                <div className='header' onClick={() => setView(0)}>sky</div>
            </div>
            {
                    view == 0 
                ?  
                    <div>
                        <div className="legend" style={{position: 'fixed', top: '10px', right: '20px', border: '1px solid black', padding: '20px', boxShadow: '10px 10px black' }}>
                        {canSave && <button onClick={() => {setSaving(true);setCanSave(false)}}>save</button>}
                        {canSaveAxis && <button onClick={() => saveAxis()}>save axis</button>}
                        <button onClick={() => setCanDelete(!canDelete)}>delete</button>
                        <input checked={drawConstellations == true} type="radio" id="html" name="fav_language" value="HTML" onClick={() => {setDrawConstellations(false);setDrawConstellations(true)}}/>
                        <label htmlFor="html">constellations</label>
                        <input type="radio" id="drawn" checked={showDrawn} onClick={() => {setShowDrawn(false);setTimeout(() => setShowDrawn(true),0)}} name="fav_language" value="HTML"/>
                        <label htmlFor="drawn">drawn</label>
                        <br></br>
                        <br></br>
                        <div className="dropdown">
                          <button className="dropbtn">{dropdownPlanes}</button>
                          <div className="dropdown-content">
                          <a href="#" onClick={() => {setDropdownPlanes(null);setDropdownPlanes('1-axis');setAxis1(false);}}>1-axis</a>
                          <a href="#" onClick={() => {setDropdownPlanes(null);setDropdownPlanes('2-axis');setAxis2(false);}}>2-axis</a>
                          </div>
                        </div>
                        <div style={{marginTop: '10px', width: '100px'}}>
                            <span style={{marginTop: '10px'}}>magnitude</span>
                            <div className="sliders_control" >
                                <input id="fromSlider" type="range" value={valueFrom} min="0" max="8" step='1'/>
                                <input id="toSlider" type="range" value={valueTo} min="0" max="8" step='1'/>
                            </div>
                        </div>
                        </div>
                        {!canSave && !canDelete && <button className="dropPlay" onClick={() => play()}>play</button>}
                        {canSave && <div style={{position: 'fixed', marginLeft: '-200px', left: '50%'}}><textarea style={{width: '400px', height: '50px'}} onChange={(e: any)=> setStory(e.target.value)}></textarea></div>}
                        <br></br>
                        <br></br>
                        {canSave && <><div style={{position: 'fixed', marginLeft: '-200px', left: '50%'}}><br></br><input
                          type="time"
                          id="appointment"
                          name="appointment"
                          onChange={(e) => setTime(e.target.value)}
                          required ></input>&nbsp;&nbsp;<input onChange={(e) => setDuration(e.target.value)} placeholder="duration (min)"></input><small>&nbsp;&nbsp;/24 hours</small> </div></>}
                        <br></br>
                        <br></br>
                        <br></br>
                        <canvas id='sky' ref={canvasRef} width="1500" height="750" onMouseDown={handleClick} onDoubleClick={() => {dbl = true;}} onContextMenu={(event) => {event.preventDefault();return false}}>
                        </canvas>
                    </div>
                :
                    view == 1 
                ?
                    <div>
                    <div>profile</div>
                    <br></br>
                    <div><i>buy a ~pass</i></div>
                    <br></br>
                    <div id="parent">
                      <div id="l">
                        <h2>free</h2>
                        <p>5 saves</p>
                        <p>local feed</p>
                        <p>magnitude</p>
                        <p>constellations</p>
                        <p>play mode</p>
                      </div>
                      <div id="r">
                        <h2>paid</h2>
                        <p>unlimited saving</p>
                        <p>public feed</p>
                        <p>name</p>
                        <p>api</p>
                        <p>compass (2027)</p>
                    </div>
                    </div>
                    <br></br>
                    <br></br>
                    <div><p>passes are a $3.46 monthly subscription to tlon. <br></br>every week from the feed, keep up with ◍  validating drawn constellations.</p></div>
                    <div><p>don't lose your spot.</p></div>
                    <br></br>
                    <br></br>
                    <span style={{fontSize: '30px', fontFamily: 'Courier', position:'absolute',marginLeft: '-35px'}}>⊗</span> <input type="color" onChange={(c) => setColorSelect(c.target.value)}/>
                    <br></br>
                    <br></br>
                    <div style={{width: '300px', margin: 'auto'}}>
                    <ul>
                        {listOfPasses}
                      </ul>
                    </div>
                    <br></br>
                    <br></br>
                    <button disabled={select ? false : true} className='checkout'>(soon) checkout {select ? <span><span style={{color: colorSelect}}>⊗ </span><span>{select}</span></span>: null}</button>
                    </div>
                : 
                    <div>
                        <div>feed</div>
                        {feed.length > 0 ? feed : 'nothing in feed'}
                    </div>
            }
        </>
    )
}

export default App
