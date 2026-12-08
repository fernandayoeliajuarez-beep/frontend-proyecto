
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";

function Libros() {
    const API = "http://localhost:3001/libros";

    const [libros, setLibros] = useState([]);
    const [titulo, setTitulo] = useState("");
    const [autor, setAutor] = useState("");
    const [editorial, setEditorial] = useState("");
    const [isbn, setIsbn] = useState("");
    const [precio, setPrecio] = useState("");
    const [existencias, setExistencias] = useState("");
    const [idEditar, setIdEditar] = useState(null);
    const [busqueda, setBusqueda] = useState("");
    const [filtro, setFiltro] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    // CONSULTAR LIBROS
    const obtenerLibros = async () => {
        try {
            const respuesta = await fetch(API);
            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error || datos.mensaje || "No fue posible consultar los libros");
            }

            setLibros(datos);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        obtenerLibros();
    }, []);

    // LIMPIAR FORMULARIO
    const limpiarFormulario = () => {
        setTitulo("");
        setAutor("");
        setEditorial("");
        setIsbn("");
        setPrecio("");
        setExistencias("");
        setIdEditar(null);
        setMensaje("");
        setError("");
    };

    // DATOS DEL LIBRO
    const datosLibro = () => ({
        titulo: titulo.trim(),
        autor: autor.trim(),
        editorial: editorial.trim(),
        isbn: isbn.trim(),
        precio: Number(precio),
        existencias: Number(existencias)
    });

    // INSERTAR LIBRO
    const insertarLibro = async () => {
        setMensaje("");
        setError("");

        if (!titulo.trim() || !autor.trim() ||
            !editorial.trim() || !isbn.trim() || precio === "" ||
            existencias === "") {
            setError("Completa todos los campos antes de insertar.");
            return;
        }

        try {
            const respuesta = await fetch(API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(datosLibro())
            });

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok) {
                throw new Error(
                    resultado.error ||
                    resultado.mensaje ||
                    "No se pudo insertar el libro."
                );
            }

            limpiarFormulario();
            setMensaje("Libro insertado correctamente en MySQL.");
            await obtenerLibros();

        } catch (err) {
            setError(err.message);
        }
    };

    // MODIFICAR LIBRO
    const modificarLibro = async () => {
        setMensaje("");
        setError("");

        if (idEditar === null) {
            setError("Selecciona primero un libro de la tabla para modificarlo.");
            return;
        }

        if (!titulo.trim() || !autor.trim() ||
            !editorial.trim() || !isbn.trim() || precio === "" ||
            existencias === "") {
            setError("Completa todos los campos antes de modificar.");
            return;
        }

        try {
            const respuesta = await fetch(`${API}/${idEditar}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(datosLibro())
            });

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok) {
                throw new Error(
                    resultado.error ||
                    resultado.mensaje ||
                    "No se pudo modificar el libro."
                );
            }

            limpiarFormulario();
            setMensaje("Libro modificado correctamente en MySQL.");
            await obtenerLibros();

        } catch (err) {
            setError(err.message);
        }
    };

    // SELECCIONAR LIBRO
    const editarLibro = (libro) => {
        setIdEditar(libro.id);
        setTitulo(libro.titulo);
        setAutor(libro.autor);
        setEditorial(libro.editorial);
        setIsbn(libro.isbn);
        setPrecio(libro.precio);
        setExistencias(libro.existencias);
        setMensaje("Libro seleccionado. Modifica sus datos en el formulario.");
        setError("");
    };

    // ELIMINAR LIBRO
    const eliminarLibro = async () => {
        setMensaje("");
        setError("");

        if (idEditar === null) {
            setError("Selecciona primero un libro de la tabla para eliminarlo.");
            return;
        }

        const confirmar = window.confirm("¿Estás seguro de eliminar este libro?");

        if (!confirmar) return;

        try {
            const respuesta = await fetch(`${API}/${idEditar}`, {
                method: "DELETE"
            });

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok) {
                throw new Error(
                    resultado.error ||
                    resultado.mensaje ||
                    "No se pudo eliminar el libro."
                );
            }

            limpiarFormulario();
            setMensaje("Libro eliminado correctamente de MySQL.");
            await obtenerLibros();

        } catch (err) {
            setError(err.message);
        }
    };

    // BUSCAR LIBROS
    const buscarLibros = () => {
        setFiltro(busqueda.trim().toLowerCase());
        setMensaje("");
        setError("");
    };

    const librosFiltrados = libros.filter((libro) =>
        `${libro.titulo} ${libro.autor} ${libro.isbn}`
            .toLowerCase()
            .includes(filtro)
    );

    return (
        <section id="libros" className="min-h-screen scroll-mt-40 p-8 bg-slate-100">
            <div className="max-w-7xl mx-auto">

                <h2 className="text-3xl font-bold text-slate-800 mb-3">
                    ADMINISTRACIÓN DE LIBROS
                </h2>

                <p className="text-slate-600 mb-8">
                    Administra los libros de BOOKVERSE. Puedes insertar nuevos
                    títulos, buscar registros, modificar información y eliminar
                    libros de la base de datos.
                </p>

                <div className="bg-white rounded-xl shadow-md p-6 mb-8">

                    <h3 className="text-xl font-bold text-slate-800 mb-6">
                        {idEditar !== null ? "Modificar libro seleccionado" : "Registro de libros"}
                    </h3>

                    <form onSubmit={(e) => e.preventDefault()}>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            <div>
                                <label className="block text-slate-700 font-medium mb-2">
                                    Título del libro
                                </label>
                                <input
                                    type="text"
                                    value={titulo}
                                    onChange={(e) => setTitulo(e.target.value)}
                                    placeholder="Ej. Orgullo y prejuicio"
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-700 font-medium mb-2">
                                    Autor
                                </label>
                                <input
                                    type="text"
                                    value={autor}
                                    onChange={(e) => setAutor(e.target.value)}
                                    placeholder="Ej. Jane Austen"
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-700 font-medium mb-2">
                                    Editorial
                                </label>
                                <input
                                    type="text"
                                    value={editorial}
                                    onChange={(e) => setEditorial(e.target.value)}
                                    placeholder="Ej. Penguin"
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-700 font-medium mb-2">
                                    ISBN
                                </label>
                                <input
                                    type="text"
                                    value={isbn}
                                    onChange={(e) => setIsbn(e.target.value)}
                                    placeholder="Ej. 9788491050115"
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-700 font-medium mb-2">
                                    Precio
                                </label>
                                <input
                                    type="number"
                                    value={precio}
                                    onChange={(e) => setPrecio(e.target.value)}
                                    min="0"
                                    step="0.01"
                                    placeholder="Ej. 250"
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-700 font-medium mb-2">
                                    Existencias
                                </label>
                                <input
                                    type="number"
                                    value={existencias}
                                    onChange={(e) => setExistencias(e.target.value)}
                                    min="0"
                                    placeholder="Ej. 15"
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                />
                            </div>

                        </div>

                        <div className="flex flex-wrap gap-3 mt-6">

                            <button
                                type="button"
                                onClick={insertarLibro}
                                className="bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-lg font-semibold"
                            >
                                Insertar
                            </button>

                            <button
                                type="button"
                                onClick={buscarLibros}
                                className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg font-semibold"
                            >
                                Buscar
                            </button>

                            <button
                                type="button"
                                onClick={modificarLibro}
                                className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold"
                            >
                                Modificar
                            </button>

                            <button
                                type="button"
                                onClick={eliminarLibro}
                                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold"
                            >
                                Eliminar
                            </button>

                            <button
                                type="button"
                                onClick={limpiarFormulario}
                                className="bg-slate-500 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold"
                            >
                                Limpiar
                            </button>

                        </div>

                    </form>
                </div>

                {mensaje && (
                    <div className="bg-green-100 text-green-800 p-4 rounded-lg mb-5">
                        {mensaje}
                    </div>
                )}

                {error && (
                    <div className="bg-red-100 text-red-800 p-4 rounded-lg mb-5">
                        {error}
                    </div>
                )}

                <div className="bg-white rounded-xl shadow-md p-6">

                    <h3 className="text-xl font-bold text-slate-800 mb-6">
                        Lista de libros registrados
                    </h3>

                    <div className="flex flex-wrap gap-3 mb-6">

                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    buscarLibros();
                                }
                            }}
                            placeholder="Buscar por título, autor o ISBN"
                            className="flex-1 min-w-64 border border-slate-300 rounded-lg p-3"
                        />

                        <button
                            type="button"
                            onClick={buscarLibros}
                            className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg font-semibold"
                        >
                            Buscar
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setBusqueda("");
                                setFiltro("");
                            }}
                            className="bg-slate-500 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold"
                        >
                            Mostrar todos
                        </button>

                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">

                            <thead>
                                <tr className="bg-slate-200 text-slate-700">
                                    <th className="p-3">ID</th>
                                    <th className="p-3">Título</th>
                                    <th className="p-3">Autor</th>
                                    <th className="p-3">Editorial</th>
                                    <th className="p-3">ISBN</th>
                                    <th className="p-3">Precio</th>
                                    <th className="p-3">Existencias</th>
                                    <th className="p-3">Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {librosFiltrados.map((libro) => (
                                    <tr
                                        key={libro.id}
                                        className={`border-b text-center ${idEditar === libro.id ? "bg-amber-50" : ""}`}
                                    >
                                        <td className="p-3">{libro.id}</td>
                                        <td className="p-3">{libro.titulo}</td>
                                        <td className="p-3">{libro.autor}</td>
                                        <td className="p-3">{libro.editorial}</td>
                                        <td className="p-3">{libro.isbn}</td>
                                        <td className="p-3">${libro.precio}</td>
                                        <td className="p-3">{libro.existencias}</td>

                                        <td className="p-3">
                                            <button
                                                type="button"
                                                onClick={() => editarLibro(libro)}
                                                className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-lg"
                                            >
                                                Seleccionar
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {librosFiltrados.length === 0 && (
                                    <tr>
                                        <td colSpan="8" className="text-center p-6 text-slate-500">
                                            No se encontraron libros.
                                        </td>
                                    </tr>
                                )}
                            </tbody>

                        </table>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Libros;