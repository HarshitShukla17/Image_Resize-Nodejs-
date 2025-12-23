import {Worker } from "node:worker_threads";
import fs from "fs"
import path from "path"
import os from "os"

const inputFolder=path.resolve("./images"); 
const outputFolder=path.resolve("./resized"); 

if(!fs.existsSync(outputFolder))
{
    fs.mkdirSync(outputFolder,{recursive:true});
}

const files = fs.readdirSync(inputFolder).filter(f => /\.(jpg|jpeg|png)$/i.test(f));

if(files.length===0)
{
    console.log("No files to resize");
    process.exit(0);
}

const maxWorkers=os.cpus().length;
console.log(`Using ${maxWorkers} workers`);

let activeWorkers=0;

const fileQueue=[...files];

function runNext()
{
    if(fileQueue.length===0&&activeWorkers===0)
    {
        console.log("all file resized");
        return;
    }

    if(fileQueue.length===0||activeWorkers>=maxWorkers)return;
    const file=fileQueue.shift();
    if(!file) return;
    activeWorkers++;

    const worker = new Worker(path.resolve("./resizeworker.js"), {
        workerData: { file, inputFolder, outputFolder }
      });

      worker.on("message",(msg)=>{
        console.log("File resized:",msg);
        activeWorkers--;
        runNext();
      })

      worker.on("error",(err)=>{
        console.error("Worker error:",err);
        activeWorkers--;
        runNext();
      })

      worker.on("exit", () => {
        activeWorkers--;
        runNext();
      });

     
}

console.log(`Processing ${files.length} images with ${maxWorkers} workers...`);
for (let i = 0; i < maxWorkers; i++) runNext();
