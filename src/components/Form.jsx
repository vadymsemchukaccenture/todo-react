import { useState } from "react";
import {
  DEFAULT_PRIORITY,
  normalizePriority,
  VALID_PRIORITIES,
} from "../utils/priority";

function Form(props) {
  const [name, setName] = useState("");
  const [priority, setPriority] = useState(DEFAULT_PRIORITY);

  // NOTE: As written, this function has a bug: it doesn't prevent the user
  // from submitting an empty form. This is left as an exercise for developers
  // working through MDN's React tutorial.
  function handleSubmit(event) {
    event.preventDefault();
    props.addTask(name, normalizePriority(priority));
    setName("");
    setPriority(DEFAULT_PRIORITY);
  }

  function handleChange(event) {
    setName(event.target.value);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="label-wrapper">
        <label htmlFor="new-todo-input" className="label__lg">
          What needs to be done?
        </label>
      </h2>

      <input
        type="text"
        id="new-todo-input"
        className="input input__lg"
        name="text"
        autoComplete="off"
        value={name}
        onChange={handleChange}
      />
      <label className="label__priority" htmlFor="new-todo-priority">
        Priority
      </label>
      <select
        id="new-todo-priority"
        name="priority"
        value={priority}
        onChange={(event) => setPriority(event.target.value)}
      >
        {VALID_PRIORITIES.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <button type="submit" className="btn btn__primary btn__lg">
        Add
      </button>
    </form>
  );
}

export default Form;
