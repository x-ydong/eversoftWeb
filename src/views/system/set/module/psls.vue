<template>
  <div class="app-container">
    <el-card class="radio-product">
      <el-radio v-model="process.state" :label="0">工序排产</el-radio>
      <el-radio v-model="process.state" :label="1">工单排产</el-radio>
    </el-card>
    <transition name="el-fade-in-linear">
      <el-card v-show="process.state" class="one-piece">
        <!--  -->
        <div class="onepiece-block">
          <div class="label">
            是否启用单件流
          </div>
          <el-switch v-model="onePiece.value1" />
        </div>
      </el-card>
    </transition>
    <div class="task_box">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span>任务优先级</span>
          <!-- <el-button style="float: right; padding: 3px 0" type="text">
            <i class="el-icon-refresh" />
          </el-button> -->
        </div>
        <div class="list_box">
          <SlickList
            v-model="taskList"
            :lock-to-container-edges="true"
            lock-axis="y"
            axis="y"
            class="list"
            helper-class="stylizedHelper"
            @input="getNewArray"
          >
            <SlickItem
              v-for="(item, index) in taskList"
              :key="index"
              class="list-item"
              :index="index"
            >
              {{ index + 1 }}.{{ item.elementDesc }}
            </SlickItem>
          </SlickList>
        </div>
      </el-card>
    </div>
    <div class="mach_title">
      机台先后规则
    </div>
    <div class="machine_box">
      <el-card v-for="(item, index) in machRule" :key="index" class="box-card">
        <div slot="header" class="clearfix">
          <span>{{ item.title }}</span>
        </div>
        <div class="list_box">
          <SlickList
            v-model="item.list"
            :lock-to-container-edges="true"
            axis="y"
            lock-axis="y"
            class="list"
            helper-class="stylizedHelper"
            @input="getNewArray"
          >
            <SlickItem
              v-for="(ele, idx) in item.list"
              :key="idx"
              class="list-item"
              :index="idx"
            >
              {{ idx + 1 }}.{{ ele.elementDesc }}
            </SlickItem>
          </SlickList>
        </div>
      </el-card>
    </div>
    <div class="otion">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
  </div>
</template>

<script>
import { SlickList, SlickItem } from 'vue-slicksort'
import setMethods from '@/api/system/sys'
export default {
  name: 'Psls',
  components: {
    SlickItem,
    SlickList
  },
  data() {
    return {
      // 机台先后
      // product: {
      //   state: '',
      // },
      // 工序排产
      process: {
        state: ''
      },
      // 任务列
      taskList: [],
      machRule: [
        // 印前
        { title: '印前', val: 'prePrint', list: [] },
        // 切纸
        { list: [], val: 'cut', title: '切纸' },
        // 瓦楞
        { list: [], val: 'corrugated', title: '瓦楞' },
        // 印刷
        { list: [], val: 'print', title: '印刷' },
        // 印后
        { list: [], val: 'postPrint', title: '印后' },
        //  成型
        { list: [], val: 'formaing', title: '成型' }
      ],
      // 单件流
      onePiece: {
        state: null,
        value1: false
      }
    }
  },
  async mounted() {
    const res = await setMethods.getProduct()
    if (res.success) {
      res.data.content.forEach(item => {
        if (item.key === 'PLAN_TYPE') {
          Object.assign(this.process, item)
        }
        if (item.key === 'ONE_PIECE_FLOW') {
          Object.assign(this.onePiece, item)
        }
      })
      this.onePiece.state
        ? (this.onePiece.value1 = false)
        : (this.onePiece.value1 = true)
    }
  },
  methods: {
    getNewArray(newList) {
      newList.forEach((ele, index) => {
        ele.sort = index + 1
      })
    },
    handleSave() {
      let list = []
      this.machRule.forEach(item => {
        list.push(...item.list)
      })
      list = [...this.taskList, ...list]
      this.onePiece.value1
        ? (this.onePiece.state = 0)
        : (this.onePiece.state = 1)
      setMethods.update(list).then(res => {
        if (res.success) {
          setMethods.updateProduct([this.process, this.onePiece]).then(res => {
            if (res.success) {
              this.$message.success('保存成功！')
            }
          })
        }
      })
    },

    queryAllPlane() {
      setMethods.getAllPlan().then(res => {
        if (res.success) {
          const rst = res.data.content
          //   机台
          const mlist = rst.filter(item => item.type === 1)
          this.machRule[0].list = (mlist.filter(
            item => item.groupType === 'PREPRESS'
          )).sort((a, b) => a.sort - b.sort)
          this.machRule[1].list = (mlist.filter(
            item => item.groupType === 'CUTTING'
          )).sort((a, b) => a.sort - b.sort)
          this.machRule[2].list = (mlist.filter(
            item => item.groupType === 'CORRUGATED'
          )).sort((a, b) => a.sort - b.sort)
          this.machRule[3].list = (mlist.filter(
            item => item.groupType === 'PRINT'
          )).sort((a, b) => a.sort - b.sort)
          this.machRule[4].list = (mlist.filter(
            item => item.groupType === 'POSTPRINT'
          )).sort((a, b) => a.sort - b.sort)
          this.machRule[5].list = (mlist.filter(
            item => item.groupType === 'FORMING'
          )).sort((a, b) => a.sort - b.sort)
          //   任务
          const tlist = rst.filter(item => item.type === 0).sort((a, b) => a.sort - b.sort)
          this.taskList = tlist
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.app-container {
  font-size: 14px;
}
.el-card.radio-product {
  margin-bottom: 15px;
  .el-radio {
    color: #303133;
    margin-right: 20px;
  }
}
.one-piece {
  margin-bottom: 15px;
  .onepiece-block {
    display: flex;
    align-items: center;
    .label {
      margin-right: 10px;
    }
  }
}
.task_box {
  .list_box {
    .list {
      max-height: 40vh;
      margin: 0 auto;
      padding: 0;
      overflow: auto;
      background-color: #f3f3f3;
      border: 1px solid #efefef;
      border-radius: 3;
      &:last-child {
        border-bottom: none;
      }
      .list-item {
        display: flex;
        align-items: center;
        width: 100%;
        padding: 20px;
        background-color: #fff;
        border-bottom: 1px solid #efefef;
        box-sizing: border-box;
        user-select: none;
        color: #333;
        font-weight: 400;
        &:hover {
          background-color: #58a3f608;
        }
      }
    }
  }
}
.stylizedHelper {
  padding: 20px;
  background-color: #fff;
  border-bottom: 1px solid #efefef;
  box-sizing: border-box;
  user-select: none;
  color: #333;
}
.mach_title {
  margin-top: 5%;
  margin-bottom: 15px;
  padding: 5px;
  height: 26px;
  font-size: 16px;
  line-height: 26px;
  color: #666;
}
.machine_box {
  width: 100%;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  .box-card {
    width: 15%;
    min-width: 150px;
    .list_box {
      .list {
        max-height: 40vh;
        margin: 0 auto;
        padding: 0;
        overflow: auto;
        background-color: #f3f3f3;
        border: 1px solid #efefef;
        border-radius: 3;
        &:last-child {
          border-bottom: none;
        }
        .list-item {
          display: flex;
          align-items: center;
          width: 100%;
          padding: 20px;
          background-color: #fff;
          border-bottom: 1px solid #efefef;
          box-sizing: border-box;
          user-select: none;
          color: #333;
          font-weight: 400;
          &:hover {
            background-color: #58a3f608;
          }
        }
      }
    }
  }
}
.otion {
  margin-top: 10px;
  padding: 5px 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
