const cl = console.log;

const inputform = document.getElementById('inputform');
const title = document.getElementById('title');
const userId = document.getElementById('userId');
const task = document.getElementById('task');
const Submit = document.getElementById('Submit');
const Update = document.getElementById('Update');
const todocontainer = document.getElementById('todocontainer');

let todoArr = [];

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const TODO_URL = `${BASE_URL}/todos`;

function snackbar(msg, icon) {
     Swal.fire({
            title: msg,
            icon: icon,
            timer: 2000,
            showConfirmButton: false
        });
}

// GET TODOS
function getTodos() {
	
             let xhr = new XMLHttpRequest();
             xhr.open('GET', TODO_URL, true);
             xhr.send();
             xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status < 300) {
                    todoArr = JSON.parse(xhr.responseText);
                    createTodoList(todoArr.slice(0, 20).reverse());
                }
            };
}

getTodos();

// STATUS ICON
function completeIcon(status) {
      return status ? `<i class="fa-solid fa-square-check fa-2x text-success"></i>`
                    : `<i class="fa-solid fa-square-xmark fa-2x text-danger"></i>`;
}

// CREATE TABLE
function createTodoList(arr) {
   let result = '';
        arr.forEach((todo, i) => {
          result += `
                <tr id="${todo.id}">
                   <td>${arr.length - i}</td>
                   <td>${todo.userId}</td>
                   <td>${todo.title}</td>
                   <td>${completeIcon(todo.completed)}</td>
                   <td> <i class="fa-regular fa-pen-to-square fa-2x text-primary"
                        onclick="onEdit(this)"></i>
                   </td>
                   <td> <i class="fa-solid fa-trash fa-2x text-danger"
                     onclick="onRemove(this)"></i>
                   </td>
                </tr>`;
   });
      todocontainer.innerHTML = result;
}

// ADD TODO
function onSubmitHandler(eve) {
          eve.preventDefault();

          let newTodo = {
                   userId: userId.value,
                   title: title.value,
                   completed: task.value === 'true'
           };
     
	       let xhr = new XMLHttpRequest();
           xhr.open('POST', TODO_URL, true);
           xhr.setRequestHeader('Content-Type', 'application/json');
           xhr.send(JSON.stringify(newTodo));
           xhr.onload = function () {
                 if (xhr.status >= 200 && xhr.status < 300) {
                         let res = JSON.parse(xhr.responseText);
                          createNewTodo(newTodo, res);
                         snackbar(`Todo ID ${res.id} Added Successfully`,'success');
                 }
            };
}

// ADD NEW ROW
function createNewTodo(todo, res) {

        let tr = document.createElement('tr');
        tr.id = res.id;

        tr.innerHTML = `
                  <td>${todoArr.length + 1}</td>
                  <td>${todo.userId}</td>
                  <td>${todo.title}</td>
                  <td>${completeIcon(todo.completed)}</td>
                  <td> <i class="fa-regular fa-pen-to-square fa-2x text-primary"
                        onclick="onEdit(this)"></i>
                 </td>
                 <td> <i class="fa-solid fa-trash fa-2x text-danger"
                       onclick="onRemove(this)"></i>
                 </td> `;

        todocontainer.prepend(tr);
         inputform.reset();
}

// EDIT TODO
function onEdit(ele) {

       let editId = ele.closest('tr').id;
       localStorage.setItem('editId', editId);

       let xhr = new XMLHttpRequest();
       xhr.open('GET', `${TODO_URL}/${editId}`, true);
       xhr.send();
       xhr.onload = function () {
             if (xhr.status >= 200 && xhr.status < 300) {

                 let editObj = JSON.parse(xhr.responseText);

                  title.value = editObj.title;
                  userId.value = editObj.userId;
                  task.value = editObj.completed;

                Submit.classList.add('d-none');
                Update.classList.remove('d-none');
            }
      };
}

// UPDATE TODO
function onUpdateHandler() {

    let updateId = localStorage.getItem('editId');

     let updateObj = {
              id: updateId,
              userId: userId.value,
              title: title.value,
              completed: task.value === 'true'
           };

        let xhr = new XMLHttpRequest();
        xhr.open('PUT', `${TODO_URL}/${updateId}`, true);
        xhr.setRequestHeader('Content-Type','application/json');
        xhr.send(JSON.stringify(updateObj));
        xhr.onload = function () {

            if (xhr.status >= 200 && xhr.status < 300) {

                 let tr = document.getElementById(updateId);
                 tr.children[1].innerText = updateObj.userId;
                 tr.children[2].innerText = updateObj.title;
                 tr.children[3].innerHTML = completeIcon(updateObj.completed);

                 inputform.reset();
                 Submit.classList.remove('d-none');
                 Update.classList.add('d-none');
                snackbar(`Todo ID ${updateId} Updated Successfully`,'success');
            }
        };
}

// DELETE TODO
function onRemove(ele) {

        let removeId = ele.closest('tr').id;

        Swal.fire({
             title: 'Are you sure?',
             text: 'Delete this Todo?',
             icon: 'warning',
             showCancelButton: true,
             confirmButtonText: 'Yes Delete'
        }).then((result) => {

             if (result.isConfirmed) {

                  let xhr = new XMLHttpRequest();
                  xhr.open('DELETE',`${TODO_URL}/${removeId}`,true);
                  xhr.send();
                  xhr.onload = function () {

                 if (xhr.status >= 200 && xhr.status < 300) {
                      ele.closest('tr').remove();
                  snackbar(`Todo ID ${removeId} Deleted Successfully`,'success');
            }
        };
    }
  });
}

     inputform.addEventListener('submit',onSubmitHandler);
     Update.addEventListener('click',onUpdateHandler);

