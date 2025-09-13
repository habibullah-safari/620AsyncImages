'use strict';
/**
 * Imposter Image Game
 * --------------------
 * This game displays batches of images: 3 dog images (from Dog API) 
 * and 1 imposter image (from Placebear). 
 * The player must spot the imposter. Score is tracked, 
 * and results are shown in a chart at the end.
 *
 * Features:
 * - Fetch API usage with error handling
 * - LocalStorage caching & shuffling
 * - Async batch creation (promises, timers, intervals)
 * - DOM manipulation for UI & score tracking
 */

// ======== DOM references & game setup ========
//localStorage.clear();
const errorPara = document.getElementsByClassName('error')[0];
const scoreButton = document.getElementById('score-button');
scoreButton.classList.add('texts');
scoreButton.addEventListener('click', displayChart);
const imageSection = document.getElementById('images');
//createScoreButton();

// ======== constants and variables
const NUMOFORIGINALS = 4;
let correctAnswers = 0;
let incorrectAnswers = 0; 
const GAMEDURATION = 50000;
const TIMER3 = 3000;
const TIMER25 = 25000;
let fetchCounter = 0;
const MINIMUMLOCALSTORAGECOUNT = 30;
const localStorageKeyIndex = 0;
const usedImages = new Set();

function displayChart() {
  // this is a inline eslint setting to ignore the Chart global variable
  /* global Chart */
  const data = {
    labels: ['Correct', 'Incorrect'],
    datasets: [{
      label: 'Results',
      data: [correctAnswers, incorrectAnswers],
      backgroundColor: [
        'rgba(255, 99, 132, 0.2)',
        'rgba(54, 162, 235, 0.2)',
      ],
      borderColor: [
        'rgb(54, 162, 235)',
        'rgb(255, 99, 132)',
      ],
      borderWidth: 1,
    }],
  };
  const config = {
    type: 'bar',
    data: data,
    options: {
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  };
  const ctx = document.getElementById('chart');
  const barChart = new Chart(ctx, config);
  const modal = document.getElementById('modal');
  modal.style.display = 'block';
  modal.addEventListener('click', () => {
    modal.style.display = 'none';
    barChart.destroy();
  });
}

// Hint: what is this function assuming about your localStorage keys?
function shuffleLocalStorage(maxSwaps = 20) {
  // Get all integer keys
  const keys = Object.keys(localStorage).
    map(Number).
    filter(k => Number.isInteger(k) && k >= 0);
  const len = keys.length;
  const swaps = Math.min(Math.floor(len / 2), maxSwaps);
  for (let i = 0; i < swaps; i++) {
    const idx1 = Math.floor(Math.random() * len);
    const idx2 = Math.floor(Math.random() * len);
    if (idx1 === idx2) {
      continue;
    }
    const key1 = keys[idx1];
    const key2 = keys[idx2];
    const temp = localStorage.getItem(key1);
    localStorage.setItem(key1, localStorage.getItem(key2));
    localStorage.setItem(key2, temp);
  }
}
/**
 * try retrieving an image from localStorage if enough are cached.
 * returns a random cached image URL, or null if not enough cached.
 */
function checkLocalStorage(){
  if (localStorage.length >= MINIMUMLOCALSTORAGECOUNT ) {
    shuffleLocalStorage();
    //const randomIndex = Math.floor(Math.random() * localStorage.length);
    //const key = localStorage.key(randomIndex);

    return localStorage.getItem(localStorageKeyIndex);
  }
  return null;
}
/**
 * save an image URL into localStorage with numeric keys.
 */
function setLocalStorage(imageSrc){
  localStorage.setItem(fetchCounter, imageSrc);
  fetchCounter++;
}
/**
 * fetch one random dog image from Dog API.
 * returns a promise resolving with the image URL.
 */
function fetchDogImage(){
  return fetch('https://dog.ceo/api/breeds/image/random')
    .then(response => {
      if(!response.ok){
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then(data =>{
      setLocalStorage(data.message);
      return data.message;
    })
    .catch( error => {
      console.error('fetch error', error);
      errorPara.style.display = 'block';
      errorPara.textContent = `Error:${error.message}`;
      throw error;
    });
}

/**
 * fetch a batch of NUMOFORIGINALS unique dog images.
 * tries from localStorage first, falls back to Dog API.
 * teturns a promise resolving with array of URLs.
 */
function fetchBatch(NUMOFORIGINALS){
  return new Promise( (resolve, reject) => {
    const images = [];
    let count = 0;

    function checkDone(){
      if (count === NUMOFORIGINALS){
        // keep track of urls across the batches
        images.forEach(url => usedImages.add(url));
        resolve(images);
      }
    }

    function handleUrlCount(url){
      // check for duplicates in batch    and    across other batches
      if(!images.includes(url) && !usedImages.has(url)){
        images.push(url);
        count++;
        checkDone();
      }else{
        // try again if there is dupicate image in batch
        fetchDogImage()
          .then(handleUrlCount)
          .catch(error => reject(error));
      }

    } 
    // filling the batch
    for (let index = 0; index < NUMOFORIGINALS; index++){
      const urlFromStorage = checkLocalStorage();
      if(urlFromStorage && (!usedImages.has(urlFromStorage))){
        handleUrlCount(urlFromStorage);
      }else{
        // pause between each fetch 
        setTimeout(() => {
          fetchDogImage()
            .then(url => handleUrlCount(url)) 
            .catch(error => reject(error));
          // this would fire the fetches in 0, 1, 2, 3 seconds  
        }, index * 1000);
      }
    }
  });
}
/**
 * fetch randomize sized bear images
 */
function getRandomSize(minSize = 100, maxSize = 300){
  const width = Math.floor( Math.random() * (maxSize - minSize + 1)) + minSize;
  const height = Math.floor( Math.random() * (maxSize - minSize + 1 )) + minSize;
  return {width, height};
}
/**
 * Create a batch of 4 images:
 * - 4 from Dog API (or cache)
 * - replaces 1 of them with imposter from Placebear
 * Adds click events for scoring.
 */
function createBatch(){
  const batchDiv = document.createElement('div');
  batchDiv.classList.add('image-batch');

  fetchBatch(NUMOFORIGINALS )
    .then(originalUrls => {
      // insert imposter randomly
      const {width, height} = getRandomSize();
      const imposterIndex = Math.floor(Math.random() * originalUrls.length);
      originalUrls[imposterIndex] = `https://placebear.com/${width}/${height}`;
      // random comparator trick
      // taken from stackoverflow
      // Math.random() returns 0 to 1 
      // Math.random() - 0.5 returns -0.5 to +0.5 wich means a and b 
      // are going to have different values eachtime.
      originalUrls.sort(()=> Math.random() - 0.5);
      // render images
      originalUrls.forEach( url => {
        const originalPic = document.createElement('img');
        originalPic.classList.add('batch-item');
        if(url.includes('placebear')){
          originalPic.classList.add('imposter');
        }
        originalPic.src = url;
        batchDiv.appendChild(originalPic);
      });
      // click handler for answers
      batchDiv.addEventListener('click', (event)=> {
        // ignore clicks other than the img parts
        if (event.target.tagName !== 'IMG') return;
        const currentImage = event.target;
        // prevent clicking multiple times on same image
        if (currentImage.dataset.clicked === 'true') return;
        currentImage.dataset.clicked = 'true';
        // apply score and img border style based on answer
        if (event.target.classList.contains('imposter') ){
          currentImage.style.borderColor = 'palegreen';
          correctAnswers++;
        }else{
          currentImage.style.borderColor = 'crimson';
          incorrectAnswers++;
        }
      });
      imageSection.appendChild(batchDiv);
    })
    .catch(error => {
      console.error('Batch fetch error ', error);
    });
}

// create new batches every 3 seconds 
const batchInterval = setInterval(createBatch, TIMER3);
// stop creating batches after 25 seconds
setTimeout( ()=> {
  clearInterval(batchInterval);
}, TIMER25);

// remove batches and call displayEnd func after GAMEDURATION seconds
setTimeout( ()=>{
  while(imageSection.firstChild){
    imageSection.removeChild(imageSection.firstChild);
  }
  displayEnd();
}, GAMEDURATION);

/*
 display game end results in a paragraph
*/
function displayEnd(){
  const resultParagraph = document.createElement('p');
  resultParagraph.innerText = `game over ! You found ${correctAnswers} imposters` +
  ` and made ${incorrectAnswers} mistakes, click on score button to see results.`;
  resultParagraph.classList.add('texts');
  imageSection.appendChild(resultParagraph);
}
  