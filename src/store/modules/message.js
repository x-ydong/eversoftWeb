
const message = {
  state: {
    notice: [], // 消息
    todo: [] // 代办
  },

  mutations: {
    SET_NOTICE: (state, notice) => {
      state.notice = notice
    },
    SET_TODO: (state, todo) => {
      state.todo = todo
    }
  }
}

export default message
