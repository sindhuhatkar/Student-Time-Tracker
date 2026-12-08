
'use client';

import { useState } from 'react';

export default function Home() {
  const [hours, setHours] = useState(5);
  const [subjects, setSubjects] = useState([
    { name: 'Operating Systems', time: 40, done: false },
    { name: 'Computer Networks', time: 60, done: false },
    { name: 'Java Programming', time: 90, done: false },
    { name: 'DBMS', time: 40, done: false },
  ]);

  const completed = subjects.filter(s => s.done).length;

  function toggleSubject(index) {
    setSubjects(old =>
      old.map((s, i) =>
        i === index ? { ...s, done: !s.done } : s
      )
    );
  }

  return (
    <main style={{
      minHeight: '100vh',
      background: '#f1f5f9',
      padding: '30px',
      fontFamily: 'Arial'
    }}>
      <h1 style={{ color: '#2563eb' }}>
        Student Time Tracker
      </h1>

      <h2>Welcome, Student!</h2>
      <p>Plan your study time and achieve your goals.</p>

      <section style={{
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        marginTop: '20px'
      }}>
        <h2>Daily Study Plan</h2>

        <label>Available study hours: </label>
        <input
          type="number"
          min="1"
          max="24"
          value={hours}
          onChange={e => setHours(Number(e.target.value))}
          style={{ padding: '8px', width: '70px' }}
        />

        <h3>Your Subjects</h3>

        {subjects.map((subject, index) => (
          <div key={subject.name} style={{
            padding: '15px',
            margin: '10px 0',
            background: '#eff6ff',
            borderRadius: '8px',
            display: 'flex',
            justifyContent: 'space-between'
          }}>
            <div>
              <strong>{subject.name}</strong>
              <p>{subject.time} minutes</p>
            </div>

            <label>
              <input
                type="checkbox"
                checked={subject.done}
                onChange={() => toggleSubject(index)}
              />
              Done
            </label>
          </div>
        ))}

        <h3>Daily Progress</h3>
        <p>
          Completed: {completed} / {subjects.length} subjects
        </p>

        <div style={{
          background: '#ddd',
          height: '15px',
          borderRadius: '10px'
        }}>
          <div style={{
            width: `${completed / subjects.length * 100}%`,
            background: '#22c55e',
            height: '15px',
            borderRadius: '10px'
          }} />
        </div>

        <h3>Available Time: {hours} hours</h3>
      </section>
    </main>
  );
}
