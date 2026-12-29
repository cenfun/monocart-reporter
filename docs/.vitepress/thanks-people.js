// Human contributors from the repository's GitHub Contributors page. Exclude bot and agent accounts.
const toMember = ([login, avatarPath]) => ({
    name: `@${login}`,
    avatar: `https://avatars.githubusercontent.com/${avatarPath}?s=96&v=4`,
    profile: `https://github.com/${login}`
});

export const contributors = [
    ['cenfun', 'u/334577'],
    ['jack5github', 'u/32806494'],
    ['alex-vungle', 'u/42924996'],
    ['anishkny', 'u/357499'],
    ['dthorne', 'u/2313142'],
    ['HardMax71', 'u/66359507']
].map(toMember);
