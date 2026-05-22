import {
  login,
  getInfo,
  logout,
  layoutData,
  SaveLayoutData,
  RestoreLayoutData,
  ResetAllUsersLayoutData,
  UpdateCurrentUser,
  ForceRefreshLayoutData
} from '@/api/login'
import {
  getToken,
  setToken,
  removeToken
} from '@/utils/auth'
import store from '@/store'

const user = {
  state: {
    token: getToken(),
    user: {},
    roles: [],
    loadMenus: false,
    docId: {
      isAdd: false,
      docId: '',
      layoutMiddle: '',
      layoutDown: '',
    } // 保存 保养计划，保养任务id
  },

  mutations: {
    SET_TOKEN: (state, token) => {
      state.token = token
    },
    SET_USER: (state, user) => {
      state.user = user
    },
    SET_ROLES: (state, roles) => {
      state.roles = roles
    },
    SET_LOAD_MENUS: (state, loadMenus) => {
      state.loadMenus = loadMenus
    },
    SET_DOC_ID: (state, docId) => {
      state.docId = docId
    }
  },

  actions: {
    // 登录
    Login({
      commit
    }, user) {
      const rememberMe = user.rememberMe
      return new Promise((resolve, reject) => {
        login(user.username, user.password, user.selectVal).then(res => {
          if (res.success) {
            if (res.data.token) {
              try {
                // 先清除上一个用户的所有缓存数据，防止跨用户数据污染
                sessionStorage.removeItem('LAYOUT_DATA')
                try {
                  localStorage.removeItem('LAYOUT_DATA') // 冗余兼容：清除旧的 localStorage
                } catch (e) {}
                sessionStorage.removeItem('isAdmin')
                sessionStorage.removeItem('dbName')
                sessionStorage.removeItem('factoryId')
                sessionStorage.removeItem('permission')

                // 设置新用户的数据
                sessionStorage.setItem('isAdmin', res.data.userInfo.admin)
                sessionStorage.setItem('dbName', res.data.userInfo.db)
                sessionStorage.setItem('factoryId', res.data.userInfo.factoryId)
                const token = res.data.token
                setToken(token, rememberMe)
                commit('SET_TOKEN', token)
                setUserInfo(res.data.userInfo, commit)
                commit('SET_LOAD_MENUS', true)
                sessionStorage.setItem('permission', JSON.stringify(res.data.userInfo.menu))
                resolve(res)
              } catch (err) {
                console.error('登录时缓存处理失败:', err)
                reject(new Error('登录处理异常'))
              }
            } else {
              reject(new Error('氾记获取失败'))
            }
          } else {
            reject(new Error('登录失败'))
          }
        }).catch(error => {
          console.error('登录API调用失败:', error)
          reject(error)
        })
      })
    },

    // 获取用户信息
    GetInfo({
      commit
    }) {
      return new Promise((resolve, reject) => {
        getInfo().then(res => {
          setUserInfo(res.data.content, commit)
          if (!window.sessionStorage.getItem('dbName')) {
            throw new Error()
          }
          resolve(res)
        }).catch(error => {
          reject(error)
        })
      })
    },

    // 登出
    LogOut({
      commit
    }) {
      return new Promise((resolve, reject) => {
        logout().then(res => {
          logOut(commit)
          try {
            // 清除所有与用户相关的缓存数据
            window.sessionStorage.removeItem('dbName')
            window.sessionStorage.removeItem('factoryId')
            window.sessionStorage.removeItem('LAYOUT_DATA')
            window.sessionStorage.removeItem('LAYOUT_DATA') // 同时清除旧的 localStorage
            resolve()
          } catch (err) {
            console.error('清除缓存失败:', err)
            logOut(commit)
            reject(err)
          }
        }).catch(error => {
          logOut(commit)
          // 即使API调用失败，也要清除缓存
          try {
            window.sessionStorage.removeItem('dbName')
            window.sessionStorage.removeItem('factoryId')
            window.sessionStorage.removeItem('LAYOUT_DATA')
            window.sessionStorage.removeItem('LAYOUT_DATA')
          } catch (err) {
            console.error('清除缓存失败:', err)
          }
          reject(error)
        })
      })
    },

    updateLoadMenus({
      commit
    }) {
      return new Promise((resolve, reject) => {
        commit('SET_LOAD_MENUS', false)
      })
    },

    // 重置当前用户布局
    ResetLayoutData({ commit }) {
      return new Promise((resolve, reject) => {
        RestoreLayoutData().then((res) => {
          if (res.success) {
            try {
              const NewArr = res.data.content
              // 先清除旧缓存，再设置新缓存
              sessionStorage.removeItem('LAYOUT_DATA')
              sessionStorage.setItem('LAYOUT_DATA', JSON.stringify(NewArr))
              resolve(res)
            } catch (parseErr) {
              console.error('布局数据解析失败:', parseErr)
              reject(new Error('布局数据格式错误'))
            }
          } else {
            reject(new Error('服务器返回错误'))
          }
        }).catch((err) => {
          console.error('重置布局失败:', err)
          reject(err)
        })
      })
    },
    // 重置所有用户布局
    ResetAllLayoutData({ commit }) {
      return new Promise((resolve, reject) => {
        ResetAllUsersLayoutData().then((res) => {
          if (res.success) {
            try {
              const NewArr = JSON.parse(res.data.content.content)
              // 先清除旧缓存，再设置新缓存
              sessionStorage.removeItem('LAYOUT_DATA')
              sessionStorage.setItem('LAYOUT_DATA', JSON.stringify(NewArr))
              resolve(res)
            } catch (parseErr) {
              console.error('布局数据解析失败:', parseErr)
              reject(new Error('布局数据格式错误'))
            }
          } else {
            reject(new Error('服务器返回错误'))
          }
        }).catch((err) => {
          console.error('重置所有用户布局失败:', err)
          reject(err)
        })
      })
    },
    // 更新当前用户布局
    UpdateLayoutData({
      commit
    }) {
      let layout1 = null
      try {
        const layoutStr = sessionStorage.getItem('LAYOUT_DATA')
        layout1 = layoutStr ? JSON.parse(layoutStr) : null
      } catch (parseErr) {
        console.error('获取本地布局数据失败:', parseErr)
        layout1 = null
      }

      return new Promise((resolve, reject) => {
        UpdateCurrentUser().then((res) => {
          if (res.success) {
            try {
              if (layout1) {
                layout1.forEach((item, index) => {
                  res.data.content.forEach((i, inx) => {
                    if (item.id == i.id) {
                      item.layoutDetailsDtos.forEach((childrenItem) => {
                        i.layoutDetailsDtos.forEach(childrenI => {
                          if (childrenItem.id == childrenI.id) {
                            childrenI.label = childrenItem.label
                            childrenI.sort = childrenItem.sort
                            childrenI.readonly = childrenItem.readonly
                            childrenI.sortable = childrenItem.sortable
                            childrenI.width = childrenItem.width
                            childrenI.visible = childrenItem.visible
                          }
                        })
                      })
                      // 同步完用户的自定义 sort 值后，按 sort 重新排序，确保列顺序与配置一致
                      i.layoutDetailsDtos.sort((a, b) => (a.sort == null ? 0 : a.sort) - (b.sort == null ? 0 : b.sort))

                    }
                  })
                })
              }

                sessionStorage.setItem('LAYOUT_DATA', JSON.stringify(res.data.content))
              sessionStorage.removeItem('LAYOUT_DATA') // 删除旧的localStorage缓存，确保同步

              const dataToSave = {
                id: store.getters.user.id,
                content: JSON.stringify(res.data.content)
              }
              SaveLayoutData(dataToSave).then(() => {
                resolve(res)
              }).catch((err) => {
                console.error('布局保存到服务器失败:', err)
                resolve(res)
              })
            } catch (err) {
              console.error('更新布局数据失败:', err)
              reject(new Error('布局数据处理异常'))
            }
          } else {
            reject(new Error('服务器返回错误'))
          }
        }).catch((err) => {
          console.error('更新布局API调用失败:', err)
          reject(err)
        })
      })

    },
    /**获取布局数据
     * @param {*} commit
    * @param {*} flag 设置为true时，强制从后端获取布局，不使用缓存
     * @returns
    **/
    GetLayoutData({
      commit
    }, flag = false) {
      // 当 flag=true 时（登录或手动刷新时），直接从后端获取
      if (flag) {
        return new Promise((resolve, reject) => {
          layoutData().then((res) => {
            if (res.success) {
              try {
                // 一弋使用 sessionStorage
                sessionStorage.setItem('LAYOUT_DATA', JSON.stringify(res.data.content))
                sessionStorage.removeItem('LAYOUT_DATA')
                resolve(res)
              } catch (err) {
                console.error('保存布局数据失败:', err)
                reject(err)
              }
            } else {
              reject(new Error('服务器返回错误'))
            }
          }).catch((err) => {
            console.error('获取布局数据API调用失败:', err)
            reject(err)
          })
        })
      }

      // 当 flag=false 时（正常会话），优先从 sessionStorage 获取
      let layout1 = null
      try {
        const layoutStr = sessionStorage.getItem('LAYOUT_DATA')
        layout1 = layoutStr ? JSON.parse(layoutStr) : null
      } catch (parseErr) {
        console.error('获取缓存布局数据失败:', parseErr)
        layout1 = null
      }

      if (layout1) {
        return new Promise((resolve, reject) => {
          try {
            resolve()
          } catch (err) {
            console.error('设置布局数据失败:', err)
            reject(err)
          }
        })
      } else {
        // 如果缓存中没有数据，从后端获取
        return new Promise((resolve, reject) => {
          layoutData().then((res) => {
            if (res.success) {
              try {
                sessionStorage.setItem('LAYOUT_DATA', JSON.stringify(res.data.content))
                resolve(res)
              } catch (err) {
                console.error('保存布局数据失败:', err)
                reject(err)
              }
            } else {
              reject(new Error('服务器返回错误'))
            }
          }).catch((err) => {
            console.error('获取布局数据API调用失败:', err)
            reject(err)
          })
        })
      }
    },
    // 强制刷新当前用户布局
    ForceRefreshLayoutData({ commit }) {
      return new Promise((resolve, reject) => {
        ForceRefreshLayoutData().then((res) => {
          if (res.success) {
            try {
              const layoutData = res.data.content
              // 清除会话缓存并更新
              sessionStorage.removeItem('LAYOUT_DATA')
              sessionStorage.setItem('LAYOUT_DATA', JSON.stringify(layoutData))
              // 双保险：更新 vuex 中的布局为 null，通知组件重新加载
              try {
                commit('SET_LAYOUT_DATA', null)
              } catch (e) {}
              resolve(res)
            } catch (err) {
              console.error('强制刷新布局数据失败:', err)
              reject(new Error('布局数据处理异常'))
            }
          } else {
            reject(new Error('服务器返回错误'))
          }
        }).catch((err) => {
          console.error('强制刷新布局API调用失败:', err)
          reject(err)
        })
      })
    }
  }
}

export const logOut = (commit) => {
  commit('SET_TOKEN', '')
  commit('SET_ROLES', [])
  commit('SET_USER', '')
  removeToken()
}

export const setUserInfo = (res, commit) => {
  res.permission = res.menu
  // 如果是admin或者superadmin 拥有所有权限
  if (res.admin || res.superAdmin) {
    commit('SET_ROLES', ['admin'])
  } else if (!res.admin || !res.superAdmin || res.permission.length === 0) {
    // 如果没有任何权限，则赋予一个默认的权限
    commit('SET_ROLES', ['ROLE_SYSTEM_DEFAULT'])
  } else {
    commit('SET_ROLES', res.roles)
  }
  commit('SET_USER', res)
}

export default user
