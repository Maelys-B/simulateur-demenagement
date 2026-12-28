import useSuggestions from './useSuggestions';

export default function ChampAdresse({ id, label, valeur, onChange, onValider }) {
  const suggestions = useSuggestions(valeur);

  return (
    <div className="profil-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        list={`${id}-suggestions`}
        maxLength={200}
        autoComplete="off"
        placeholder="ex : 10 rue de la Paix, Paris"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onValider();
          }
        }}
      />
      <datalist id={`${id}-suggestions`}>
        {suggestions.map((adresse) => (
          <option key={adresse} value={adresse} />
        ))}
      </datalist>
    </div>
  );
}
