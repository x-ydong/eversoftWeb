import store from '@/store'

export default {
  inserted(el, binding, vnode) {
    const { value } = binding
    const roles = store.getters && store.getters.roles
    const userPms = store.getters && store.getters.userPms
    const allroles = [...roles, ...userPms]
    if (value && value instanceof Array && value.length > 0) {
      const permissionRoles = value
      const hasPermission = allroles.some(role => {
        return permissionRoles.includes(role)
      })
      if (!hasPermission) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    } else {
      throw new Error(`使用方式： v-permission="['admin','editor']"`)
    }
  }
}
