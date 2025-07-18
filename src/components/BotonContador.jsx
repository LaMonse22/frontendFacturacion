import {useState} from "react";

function BotonContador ({texto}) {

    const [contador,setcontador] = useState(0)
    return (
        <button  onClick={() => setcontador(contador + 1)}>
            {texto} {contador}

        </button>
    )

}
export default BotonContador