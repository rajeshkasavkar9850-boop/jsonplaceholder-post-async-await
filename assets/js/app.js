
const cl = console.log;




const postForm = document.getElementById('postForm')
const addPostBtn = document.getElementById('addPostBtn')
const updatePostBtn = document.getElementById('updatePostBtn')
const spinner = document.getElementById('spinner')
const titleControl = document.getElementById('title')
const contentControl = document.getElementById('content')
const userIdControl = document.getElementById('userId')



const BASE_URL = `https://crud-b20-28156-default-rtdb.firebaseio.com/`;

const POSTS_URL = `${BASE_URL}/posts.json`;

const postCardContainer = document.getElementById('postCardContainer')


 let postsArr = [];
  function objToArr(obj){
    for (const key in obj) {
         postsArr.push({...obj[key], id : key})
     }
   }




  function toggleSpinner(flag){
    if(flag){
        spinner.classList.remove('d-none')
    }else{
        spinner.classList.add('d-none')
    }
  }


function snackbar(msg,icon){
    Swal.fire({
        title : msg,
        timer : 1000,
        icon : icon
    })
}

const createpostCards = arr =>{
    postsArr = arr;
    let result = '';
   for(let i = arr.length - 1; i >= 0; i--){
        result += `<div class="col-md-4 mb-4" id="${arr[i].id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>
                            ${arr[i].title}
                        </h3>
                    </div>
                    <div class="card-body">
                        <p>
                            ${arr[i].Content}
                        </p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick = "onEdit(this)"
                         class="btn btn-sm btn-primary" role="button">Edit</button>
                        <button onclick = "onRemove(this)"
                         class="btn btn-sm btn-danger" role="button">Remove</button>
                    </div>
                </div>
            </div>`
   }
    postCardContainer.innerHTML = result;
    
}

  async function makeApiCall(api_url, method_name, msg_Body = null){
    msg_Body = msg_Body ? JSON.stringify(msg_Body) : null

      toggleSpinner(true)
    const config = {
    method : method_name,
    body : msg_Body,
    headers :{
        auth : "JWT Token from LS"
    }
   }

   try{
    let res = await fetch(api_url,config)
    let data = await res.json()

    if(!res.ok){
        let err = data.err || res.statusText || 'Something went Wrong!!'
        throw new Error(err)
    }
      return data;//Object get

   }catch(err){
     snackbar(err,'error')
   } finally{
    toggleSpinner(false)
   }

}

// makeApiCall(POSTS_URL,"GET")
//  .then(data =>{
//     cl(data)
//     objToArr(data)
//     createpostCards(postsArr)
//  })


async function fetchPost (){
    try{
        let data = await makeApiCall(POSTS_URL,"GET")
        objToArr(data)
        createpostCards(postsArr)
    }catch(err){
        snackbar(err,'error')
    }
}

 fetchPost ()



 async function onPostSubmit(eve){
    eve.preventDefault()

    let postObj = {
        title : titleControl.value,
        Content : contentControl.value,
        userId : userIdControl.value
    }
      try{
        let res = await makeApiCall(POSTS_URL,"POST",postObj)
          
        let col = document.createElement('div');
        col.className = `col-md-4 mb-4`;
        col.id = res.name;
        col.innerHTML =`<div class="card h-100">
                    <div class="card-header">
                        <h3>
                            ${postObj.title}
                        </h3>
                    </div>
                    <div class="card-body">
                        <p>
                            ${postObj.Content}
                        </p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick = "onEdit(this)"
                         class="btn btn-sm btn-primary" role="button">Edit</button>
                        <button onclick = "onRemove(this)"
                         class="btn btn-sm btn-danger" role="button">Remove</button>
                    </div>
                </div>`
            // postCardContainer.prepend(col)
            postForm.reset()
            fetchPost()   
         snackbar("Post Added Successfully","success"); 
      }catch(err){
        snackbar(err)
      }
  }

   function onEdit(ele){
     let EDIT_ID = ele.closest('.col-md-4').id;
      localStorage.setItem('EDIT_ID',EDIT_ID);
        //find object from array
      let EDIT_OBJ = postsArr.find(post => post.id === EDIT_ID);
          //fill form
        titleControl.value = EDIT_OBJ.title;
        contentControl.value = EDIT_OBJ.Content;
        userIdControl.value = EDIT_OBJ.userId;

        addPostBtn.classList.add('d-none')
        updatePostBtn.classList.remove('d-none')
      }
   
   async function onPostUpdate(){
        let UPDATE_ID = localStorage.getItem('EDIT_ID')
        let UPDATED_OBJ = {
            title : titleControl.value,
            Content : contentControl.value,
             userId : userIdControl.value,
             id   : UPDATE_ID
        }
           let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}.json`

            try{
    await makeApiCall(UPDATE_URL,"PATCH",UPDATED_OBJ);

    fetchPost(); // refresh UI

    postForm.reset();

    addPostBtn.classList.remove('d-none');
    updatePostBtn.classList.add('d-none');

    snackbar("Post Updated","success");

  }catch(err){
    snackbar(err.message || err,'error');
  }
}
    
 function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-4').id
     Swal.fire({
  title: "Do you want to remove this post?",
  showCancelButton: true,
  confirmButtonText: "Remove",
 
}).then(async(result) => {
  if (result.isConfirmed){
    let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}.json`
     try{
      await  makeApiCall(REMOVE_URL,"DELETE")
      ele.closest('.col-md-4').remove();
      snackbar("Post Deleted","success");
     }catch(err){
        snackbar(err.message || err,'error');
     }
    
  }
    
});
}





postForm.addEventListener('submit',onPostSubmit)
updatePostBtn.addEventListener('click',onPostUpdate)