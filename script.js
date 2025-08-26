'use strict';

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
//===============================================================


//=======================================================================

function fetchDogImage(){
    // fetch image 
    
    fetch('https://dog.ceo/api/breeds/image/random')
      .then(response => {
        if(!response.ok){
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      // data is the jsonified version of the response
      .then(data =>{
       
        //imageSection.appendChild(image);
        const image = document.createElement('img');
        imageSection.appendChild(image);
        image.src = data.message;
        errorPara.textContent = '';
      })
      .catch( error => {
        console.error('fetch error', error);
        errorPara.textContent = `Error:${error.message}`;
      });
  }

  //const intervalId = setInterval(fetchDogImage, 2000);

  // setTimeout( ()=> {
  //   // stop calling 
  //   clearInterval(intervalId);
  // }, 15000  );

  function createBatch(){
    const imageSection = document.getElementById('images');
    const image1 = document.createElement('img');
    const image2 = document.createElement('img');
    const image3 = document.createElement('img');
    const image4 = document.createElement('img');
    image1.src = "./assets/nature-1";
    image2.src = "./assets/nature-2";
    image3.src = "./assets/nature-3";
    image4.src = "./assets/nature-4";
    const errorPara = document.getElementsByClassName('error');
    


    
  }