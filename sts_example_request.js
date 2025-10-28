const formdata = new FormData();
formdata.append("audio_file", fileInput.files[0], "17-t17-officer.mp3");
formdata.append("method", "pipeline");
formdata.append("chunk_length_s", "30");
formdata.append("batch_size", "8");
formdata.append("cleanup_after", "3600");

const requestOptions = {
  method: "POST",
  body: formdata,
  redirect: "follow"
};

fetch("http://192.168.4.54:8001/transcribe", requestOptions)
  .then((response) => response.text())
  .then((result) => console.log(result))
  .catch((error) => console.error(error));