import { parentPort, workerData } from "node:worker_threads";
import sharp from "sharp";
import path from "path";

const { file, inputFolder, outputFolder } = workerData;
if(!file||!inputFolder||!outputFolder)
{
    parentPort.postMessage(`Error: ${file}`);
    throw new Error("Invalid worker data");
}

const inputPath = path.join(inputFolder, file);
const outputPath = path.join(outputFolder, file);

async function resizeImage() {
  try {
    await sharp(inputPath)
      .resize(800, 600) 
      .toFile(outputPath);

    parentPort.postMessage(file); 
  } catch (err) {
    parentPort.postMessage(`Error: ${file}`);
    throw err;
  }
}

resizeImage();
