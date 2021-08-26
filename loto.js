$(document).ready(function(){
  var $audio = $('#audio')
    var random =  Math.floor(Math.random() * 90) + 2
     var arr = [];
     arr.push(random);
     while(arr.length < 90){
        var r = Math.floor(Math.random() * 90 + 2);
        if(arr.indexOf(r) === -1) arr.push(r)
     }
   var i = 0
   function deploy(){
    var $blocks = $('div')
    var $start = $('.start')
    var $stop = $('.stop')
    var $continue = $('.continue')
    var $restart = $('.restart')
    resetButton()
    $start.on('click', function(){
      showButton()
      $start.css('display', 'none')
      url = `audio\\raoloto${arr[i]}.webm`
      
      $audio.attr('src', url)
      $audio.trigger('load')
      $audio.trigger('play')
      
    })

    $audio.on('ended', function(){
      $('div:nth-child('+(arr[i] + 2)+')').addClass('flip-it').addClass('content')
      setTimeout(function(){
        $blocks.removeClass('flip-it')
      },7000)
      i++
      i === 90 && location.reload()
      $start.click()
    })

    $continue.on('click', function(){
        
        $stop.css('display', 'inline')
        $continue.css('display','none')
        $audio.trigger('play')
    })
    
    $stop.on('click', function(){
        
        $stop.css('display', 'none')
        $continue.css('display','inline')
        $audio.trigger('pause')
    }) 

     $restart.on('click', function(){
        location.reload()
    }) 
    function resetButton(){
      $continue.css('display', 'none')
      $restart.css('display', 'none')
      $stop.css('display', 'none')
    }
    function showButton(){
      $continue.css('display', 'none')
      $restart.css('display', 'inline')
      $stop.css('display', 'inline')
    }
   }
   deploy();
 });

