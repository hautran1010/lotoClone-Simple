$(document).ready(function(){
    var random =  Math.floor(Math.random() * 90) + 2
     var arr = [];
     arr.push(random);
     while(arr.length < 90){
        var r = Math.floor(Math.random() * 90 + 2);
        if(arr.indexOf(r) === -1) arr.push(r)
     }
    var i = 0
    var url = `audio\\raoloto${arr[i]}.webm`;
   function deploy(){
     var $blocks = $('div')
     var $start = $('.start')
     var $stop = $('.stop')
     var $continue = $('.continue')
     $continue.css('display','none')
     var $restart = $('.restart')
     var play = true
     
     $start.on('click', function(){
      console.log(url)
      $start.css('display', 'none')
      url = `audio\\raoloto${arr[i]}.webm`;
      var audioObj = new Audio(url)
      play && audioObj.play()
      $(audioObj).on('ended', function(){
          audioObj.currentTime = 0
          $('div:nth-child('+(arr[i] + 2)+')').addClass('flip-it').addClass('content');
          setTimeout(function(){
            $blocks.removeClass('flip-it')
            if (play){
              i++
              $start.click()
              audioObj.pause()
            }
          },7000)
 
        })

        // continue playing
        $continue.on('click', function(){
          play = true
          $stop.css('display', 'inline')
          $continue.css('display','none')
          audioObj.play()
        })
          // stop play
            $stop.on('click', function(){
              play = false 
              $stop.css('display', 'none')
              $continue.css('display','inline')
              audioObj.pause()
              audioObj.currentTime = audioObj.played.end(0)
            })
            
    
        
     })
     $restart.on('click', function(){
      location.reload()
     }) 
   }
   deploy();
 });

