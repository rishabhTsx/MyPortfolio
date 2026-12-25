const drive = id => 'https://drive.google.com/file/d/' + id + '/view'
const devTown = id => 'https://cert.devtown.in/verify/' + id
const weaver = id => 'https://certificates.openweaver.com/en/verify/' + id

// Titles, issuing organizations, issue dates and credential links from LinkedIn.
export const certificates = [
  ['Web Development and Designing', 'Oasis Infobyte', 'Apr 2023', drive('16q7dlVMsnDo-m35g4ip9mzzPkIIyFkw2')],
  ['Introduction to C Programming', 'Sololearn', 'Apr 2023', drive('1aOEznbuaZ_ywzuh6vYgW6TCJixX8nVWY')],
  ['Hands-on Cloud Computing with AWS', 'GDG KIIT', 'Jan 2023', devTown('2nkqf8')],
  ['Photography', 'Internshala', 'Dec 2022', drive('1dwan3PvfaFcRKFqFieF6jFTKY0czdfId')],
  ['Excel for Beginners', 'Great Learning', 'Aug 2023', drive('1qOLPYHswFDn8gUmJfk1fASyrPsDsWRdk')],
  ['Cascading Style Sheets (CSS)', 'Sololearn', 'Mar 2023', drive('1aQVBig33Ggeg7H-TB0h53O15UqprG8PV')],
  ['HTML', 'Sololearn', 'Feb 2023', drive('1aOgUIKXaQyJXbyZj9GWtFoexlwZT1ju0')],
  ['Basics of HTML/CSS for Beginners Online Bootcamp', 'Open Weaver', 'Jan 2023', weaver('66605469035828')],
  ['Basics of Python Programming for Absolute Beginners Bootcamp', 'Open Weaver', 'Jan 2023', weaver('71984042533440')],
  ['Hands-on Cloud Computing with AWS Bootcamp', 'Microsoft Imagine Cup', 'Jan 2023', devTown('Z21qEcS')],
  ['Hands-on Cloud Computing with AWS – February 2023', 'DevTown', 'Jan 2023', devTown('K3wNj')],
  ['Tinder Clone using HTML & CSS', 'GDG KIIT', 'Jan 2023', devTown('Z218ciO')],
  ['Tinder Clone using HTML & CSS Bootcamp', 'Microsoft Learn Student Ambassadors, KIIT Chapter', 'Jan 2023', devTown('gHXpQ')],
  ['Tinder Clone using HTML & CSS – February 2023', 'DevTown', 'Jan 2023', devTown('ZoDlJP')],
  ['Web Development', 'Wissenaire, IIT Bhubaneswar', 'Nov 2022', drive('1C1rzKK2ndXvNu1g0Thp_iYYhtwd5Our1')],
]
