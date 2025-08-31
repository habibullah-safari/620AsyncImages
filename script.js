'use strict';

//localStorage.clear();
const errorPara = document.getElementsByClassName('error')[0];
const scoreButton = document.getElementById('score-button');
scoreButton.classList.add('texts');
scoreButton.addEventListener('click', displayChart);
const imageSection = document.getElementById('images');
//createScoreButton();


let correctAnswers = 0;
let incorrectAnswers = 0; 
const GAMEDURATION = 30000;
//const TIMER2 = 2000;
const TIMER3 = 3000;
//const TIMER15 = 15000;
//const TIMER20 = 20000;
const TIMER25 = 25000;
let fetchCounter = 0;
const MINIMUMLOCALSTORAGECOUNT = 20;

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
function checkLocalStorage(element){
  const storedValues = [];
  if (localStorage.length >= MINIMUMLOCALSTORAGECOUNT ) {
    shuffleLocalStorage();
    for (let index = 0; index < localStorage.length; index++){
      storedValues.push(localStorage.getItem(localStorage.key(index)));
    }
    element.src = storedValues[ Math.floor( Math.random() * localStorage.length )  ];
    return true;
  }
  return false;
}
//=======================================================================
function setLocalStorage(imageSrc){
  localStorage.setItem(fetchCounter, imageSrc);
  fetchCounter++;
}
//=======================================================================
function fetchDogImage(element){
  if ( !checkLocalStorage(element) ){
    fetch('https://dog.ceo/api/breeds/image/random')
      .then(response => {
        if(!response.ok){
          element.src = './assets/originals/oops.jpg';
          errorPara.style.display = 'block';
          errorPara.innertext = `response not OK !${response.statusText}`;
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
    // data is the jsonified version of the response
      .then(data =>{
        element.src = data.message;
        setLocalStorage(data.message);
      })
      .catch( error => {
        console.error('fetch error', error);
        errorPara.style.display = 'block';
        errorPara.textContent = `Error:${error.message}`;
        element.src = './assets/originals/oops.jpg';
      });
  }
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

  const originalPic0 = document.createElement('img');
  originalPic0.classList.add('batch-item');
  const originalPic1 = document.createElement('img');
  originalPic1.classList.add('batch-item');
  const originalPic2 = document.createElement('img');
  originalPic2.classList.add('batch-item');
  const imposterPic = document.createElement('img');
  imposterPic.classList.add('batch-item', 'imposter');

  fetchDogImage(originalPic0);
  fetchDogImage(originalPic1);
  fetchDogImage(originalPic2);
  imposterPic.src = 'https://placebear.com/200/300';

  // randomizing img appending
  const imageArray = [originalPic0, originalPic1, originalPic2, imposterPic];
  // Math.random() returns 0 to 1 
  // Math.random() - 0.5 returns -0.5 to +0.5 wich means a and b 
  // are going to have different values eachtime.
  imageArray.sort( ()=> Math.random() - 0.5);
  imageArray.forEach(img => batchDiv.appendChild(img) );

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
  `and made ${incorrectAnswers} mistakes, click on score button to see results.`;
  resultParagraph.classList.add('texts');
  imageSection.appendChild(resultParagraph);
}
  