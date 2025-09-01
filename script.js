'use strict';

//localStorage.clear();
const errorPara = document.getElementsByClassName('error')[0];
const scoreButton = document.getElementById('score-button');
scoreButton.classList.add('texts');
scoreButton.addEventListener('click', displayChart);
const imageSection = document.getElementById('images');
//createScoreButton();

const NUMOFORIGINALS = 4;
let correctAnswers = 0;
let incorrectAnswers = 0; 
const GAMEDURATION = 30000;
//const TIMER2 = 2000;
const TIMER3 = 3000;
//const TIMER15 = 15000;
//const TIMER20 = 20000;
const TIMER25 = 25000;
let fetchCounter = 0;
const MINIMUMLOCALSTORAGECOUNT = 30;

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
//=======================================================================
function checkLocalStorage(){

  if (localStorage.length >= MINIMUMLOCALSTORAGECOUNT ) {
    shuffleLocalStorage();
    const randomIndex = Math.floor(Math.random() * localStorage.length);
    const key = localStorage.key(randomIndex);
    return localStorage.getItem(key);
  }
  return null;
}
//=======================================================================
function setLocalStorage(imageSrc){
  localStorage.setItem(fetchCounter, imageSrc);
  fetchCounter++;
}
//=======================================================================
// if ( !checkLocalStorage(element) ){
        
//         }

function fetchDogImage(){
  return new Promise( (resolve, reject) => {
    fetch('https://dog.ceo/api/breeds/image/random')
      .then(response => {
        if(!response.ok){
          //element.src = './assets/originals/oops.jpg';
          errorPara.style.display = 'block';
          errorPara.innerText = `response not OK !${response.statusText}`;
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data =>{
        setLocalStorage(data.message);
        resolve(data.message);
      })
      .catch( error => {
        console.error('fetch error', error);
        errorPara.style.display = 'block';
        errorPara.textContent = `Error:${error.message}`;
        reject(error);
      });
  });
}

function fetchBatch(NUMOFORIGINALS){
  return new Promise( (resolve, reject) => {
    const images = [];
    let count = 0;

    function checkDone(){
      if (count === NUMOFORIGINALS){
        resolve(images);
      }
    }

    function handleUrlCount(url){
      // check for duplicates first
      if(!images.includes(url)){
        images.push(url);
        count++;
        checkDone();
      }else{
        fetchDogImage()
          .then(handleUrlCount)
          .catch(error => reject(error));
      }

    } 

    for (let index = 0; index < NUMOFORIGINALS; index++){
      const urlFromStorage = checkLocalStorage();
      if(urlFromStorage){
        handleUrlCount(urlFromStorage);
      }else{
        fetchDogImage()
          .then(handleUrlCount) 
          .catch(error => reject(error));
      }
    }
  });
}

// setTimeout( ()=> {
//   // stop calling 
//   clearInterval(intervalId);
// }, timer15  );

// function fetchImposterImage(imageElement){
//   fetch('https://placebear.com/200/300')
//     .then(response => {
//       if(!response.ok){
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }     
//       imageElement.src = response;
//     })
//     .catch( error => {
//       console.error('fetch error', error);
//       errorPara.textContent = `Error:${error.message}`;
//     }); 

// }

function createBatch(){
  const batchDiv = document.createElement('div');
  batchDiv.classList.add('image-batch');

  fetchBatch(NUMOFORIGINALS )
    .then(originalUrls => {
      const imposterIndex = Math.floor(Math.random() * originalUrls.length);
      originalUrls[imposterIndex] = 'https://placebear.com/200/300';
      originalUrls.sort(()=> Math.random() - 0.5);

      originalUrls.forEach( url => {
        const originalPic = document.createElement('img');
        originalPic.classList.add('batch-item');
        if(url.includes('placebear')){
          originalPic.classList.add('imposter');
        }
        originalPic.src = url;
        batchDiv.appendChild(originalPic);
      });

      // Math.random() returns 0 to 1 
      // Math.random() - 0.5 returns -0.5 to +0.5 wich means a and b 
      // are going to have different values eachtime.

      // imageArray.sort( ()=> Math.random() - 0.5);
      // imageArray.forEach(img => batchDiv.appendChild(img) );

      batchDiv.addEventListener('click', (event)=> {
        if (event.target.tagName !== 'IMG') return;

        const currentImage = event.target;
        if (currentImage.dataset.clicked === 'true') return;
        currentImage.dataset.clicked = 'true';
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


const batchInterval = setInterval(createBatch, TIMER3);
setTimeout( ()=> {
  clearInterval(batchInterval);
}, TIMER25);

setTimeout( ()=>{
  //imageSection.remove();
  while(imageSection.firstChild){
    imageSection.removeChild(imageSection.firstChild);
  }
  displayEnd();
}, GAMEDURATION);

function displayEnd(){
  const resultParagraph = document.createElement('p');
  resultParagraph.innerText = `game over ! You found ${correctAnswers} imposters` +
  ` and made ${incorrectAnswers} mistakes, click on score button to see results.`;
  resultParagraph.classList.add('texts');
  imageSection.appendChild(resultParagraph);
}
  