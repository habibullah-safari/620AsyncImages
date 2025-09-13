
👉 Assignment spec is at <https://dawsoncollege.gitlab.io/520JS/520-Web/assessment/01_a1_event_loop_promise_fetch/01_a1_spec.html>

#  Imposter Image Game

Habibullah Safari

## Overview

Briefly summarize what this app does. 

Please include a screenshot (save the image file in your repo and then 
embed it using markdown syntax so it displays when someone visits your repo on GitLab)

* This web app is going to be a game of spotting an imposter image out of an image batch of pictures. 
* Each batch contains 4 images: 3 originals fetched from the Dog API and 1 impostor from Placebear.
* Users select images they think are impostors, and their score is tracked.
* The score button shows correct vs incorrect selections.

![Game Screenshot](assets/screenshots/screenshot.png)

### Stakeholder Requirements

This is where you should document your understanding of requirements ('the spec') 

* As far as I understood the Stakeholder requires an interactive web page where the user can play an imposter game. which means the user is shown batchese of 4 pictures which are fetched from APIs to indicate the imposter one out of 4. And then the user can select 1 or many pictures then click on the score button which will show either the answer is correct or not. The game ends when all the images are cleared from the screen. The score is always possible to check during the game. 

* 
### Fetching APIs 
* primary API: https://dog.ceo/api/breeds/image/random
* Secondary API: https://placebear.com/200/300
* fetch and make batches of 4 => used custom promise 
* handle no response
* handle error in fetch
* handling promises  

* using localStorage and cache (when fetches are done then keep the data in the memory)
* Dom manipulation (button, sections to add images)
* Dom manipulation (when the images are selected the wrong answer (red background) right answer (green))
* managing the function to work asynchorously so there is not much of heavy work on the cpu and the web page itself.
* managing timers (intervals and timeouts)
* clean, readable, maintainable code as much as possible.

## Setup

What does someone have to do to set up and run the app locally after they clone the repo?
* cd into Assignment1 folder and open the index.html directly 

What if they want to check code style at the command-line?
* After cloning the project one should cd into the Assignement1 folder and 
    * npm install => to install all dependencies listed in package.json
    * npm run lint => runs eslint to check all files in the current folder against eslint rules like indentations etc and reports them.
    * npx eslint --fix . =>  to fix all the errors that can be solved safely like missing semi colons etc. 
## Credits

Cite external sources and what they helped you with. 
(Please add comments above any code that was heavily inspired by external sources.)

- images source => https://www.istockphoto.com/vector opps-pop-art-comic-book-text-speech-bubble-gm1248577451-363676334

- documentations/ mostly syntax related => https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions

- how to randomize an array => https://stackoverflow.com/questions/28671893/select-random-item-from-javascript-record-array-and-convert-it-to-array