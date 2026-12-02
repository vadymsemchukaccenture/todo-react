import { useEffect, useRef, useState } from "react";

function usePrevious(value) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
}

function Todo(props) {
  const [isEditing, setEditing] = useState(false);
  const [newName, setNewName] = useState(props.name);
  const [validationMessage, setValidationMessage] = useState("");

  const editFieldRef = useRef(null);
  const editButtonRef = useRef(null);

  const wasEditing = usePrevious(isEditing);

  function handleChange(event) {
    const enteredName = event.target.value;
    setNewName(enteredName);
    if (validationMessage && enteredName.trim()) {
      setValidationMessage("");
    }
  }

  function beginEditing() {
    setNewName(props.name);
    setValidationMessage("");
    setEditing(true);
  }

  function cancelEditing() {
    setNewName(props.name);
    setValidationMessage("");
    setEditing(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = newName.trim();

    if (!trimmedName) {
      setValidationMessage("Please enter a title.");
      editFieldRef.current?.focus();
      return;
    }

    props.editTask(props.id, trimmedName);
    setValidationMessage("");
    setEditing(false);
  }

  const editingTemplate = (
    <form className="stack-small" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label className="todo-label" htmlFor={props.id}>
          New name for {props.name}
        </label>
        <input
          id={props.id}
          className="todo-text"
          type="text"
          value={newName}
          onChange={handleChange}
          ref={editFieldRef}
          aria-invalid={Boolean(validationMessage)}
          aria-describedby={
            validationMessage ? `${props.id}-title-error` : undefined
          }
        />
        {validationMessage ? (
          <p id={`${props.id}-title-error`} role="alert">
            {validationMessage}
          </p>
        ) : null}
      </div>
      <div className="btn-group">
        <button
          type="button"
          className="btn todo-cancel"
          onClick={cancelEditing}>
          Cancel
          <span className="visually-hidden">renaming {props.name}</span>
        </button>
        <button type="submit" className="btn btn__primary todo-edit">
          Save
          <span className="visually-hidden">new name for {props.name}</span>
        </button>
      </div>
    </form>
  );

  const viewTemplate = (
    <div className="stack-small">
      <div className="c-cb">
        <input
          id={props.id}
          type="checkbox"
          defaultChecked={props.completed}
          onChange={() => props.toggleTaskCompleted(props.id)}
        />
        <label className="todo-label" htmlFor={props.id}>
          {props.name}
        </label>
      </div>
      <div className="btn-group">
        <button
          type="button"
          className="btn"
          onClick={beginEditing}
          ref={editButtonRef}>
          Edit <span className="visually-hidden">{props.name}</span>
        </button>
        <button
          type="button"
          className="btn btn__danger"
          onClick={() => props.deleteTask(props.id)}>
          Delete <span className="visually-hidden">{props.name}</span>
        </button>
      </div>
    </div>
  );

  useEffect(() => {
    if (!wasEditing && isEditing) {
      editFieldRef.current?.focus();
    } else if (wasEditing && !isEditing) {
      editButtonRef.current?.focus();
    }
  }, [wasEditing, isEditing]);

  return <li className="todo">{isEditing ? editingTemplate : viewTemplate}</li>;
}

export default Todo;
