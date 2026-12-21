const UPDATE_REPO = 'x7zachary/stretchly'
const REPO_URL = `https://github.com/${UPDATE_REPO}`
const RELEASES_URL = `${REPO_URL}/releases/latest`

class VersionChecker {
  latest () {
    return fetch(
      `https://api.github.com/repos/${UPDATE_REPO}/releases/latest`,
      {
        method: 'GET',
        headers: { 'User-Agent': UPDATE_REPO },
        mode: 'cors',
        cache: 'default'
      })
      .then(response => response.text())
      .then(body => JSON.parse(body).tag_name)
      .catch(() => {})
  }
}

export default VersionChecker
export { UPDATE_REPO, REPO_URL, RELEASES_URL }
