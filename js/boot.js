document.documentElement.classList.add('js');
// Anti-clickjacking: si alguien mete la página dentro de un iframe, no se muestra y se intenta salir a la ventana principal.
// (La protección completa es la cabecera X-Frame-Options / frame-ancestors en el hosting.)
if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location.replace(window.self.location.href)}catch(e){}}
