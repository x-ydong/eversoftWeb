<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :visible="processVisable"
    :before-close="cloesMotal"
    title="选择工艺"
    width="500px"
  >
    <div class="up_content">
      <div class="proces_type_tree item">
        <el-tree
          :props="props"
          :data="processTypeData"
          :indent="26"
          @node-click="treeNodeClick"
        />
      </div>
      <div class="proces item">
        <div v-if="processList.length===0" class="note">暂无数据</div>
        <div v-for="(item,index) in processList" :key="index" class="process_item">{{ item.name }}
          <i class="el-icon-plus" @click="selectProcess(item)" />
        </div>
      </div>
    </div>
    <div class="proces_list">
      <div class="list_note">
        已选择的工艺列表
        <el-button size="mini" icon="el-icon-delete" @click="clearList">清空</el-button>
      </div>
      <div class="list_table">
        <el-table :data="selectedProcessList" height="197px" style="width:100%" border>
          <el-table-column
            label="序号"
            type="index"
            width="80"
            align="center"
          />
          <el-table-column label="工艺名称" prop="processName" align="center" />
          <el-table-column label="移除" align="center" width="80px">
            <template slot-scope="scope">
              <el-button type="text" @click="dropProcess(scope.row)"><i class="el-icon-close" /></el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <div slot="footer" class="dialog-footer mt-10">
      <el-button type="text" @click="cloesMotal">
        取消
      </el-button>
      <el-button
        type="primary"
        @click="submitProcess"
      >
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { queryProcessTypeTree, queryPartProcessType, queryProcessTypeByGroup } from '@/api/base/processType'
import { initData } from '@/api/data'

export default {
  name: 'QueryProcessTypeTree',
  props: {
    machProcessList: Array
  },
  data() {
    return {
      // 选择的工艺列表数据
      selectedProcessList: [],
      // 查询的工艺列表数据
      processList: [],
      // 工艺弹窗开关
      processVisable: false,
      processTypeData: [],
      props: {
        children: 'children',
        label: 'name'
      }
    }
  },
  methods: {
    //   提交通知父组件值改变
    submitProcess() {
      this.$parent.finishProcessSelect(this.selectedProcessList)
    },

    // 清空已选择的工艺
    clearList() {
      this.selectedProcessList = []
    },

    // 点击“×"
    dropProcess(row) {
      this.selectedProcessList = this.selectedProcessList.filter(item => {
        return item.processId !== row.processId
      })
    },

    // 点击“+”号---校验重复
    selectProcess(item) {
      // console.log(item)
      const obj = {
        processId: item.id,
        processName: item.name,
        effFx: '',
        remainFx: '',
        setupTimeFx: '',
        wagesFx: '',
        workGroup: item.groupType
      }
      // 校验已选择列表的数据
      const rst = this.selectedProcessList.some(ele => {
        return ele.processId === item.id
      })
      rst ? this.$message.warning('请不要重复选择！') : this.selectedProcessList.push(obj)
    },

    // 点击工艺树节点查询工艺
    treeNodeClick(data) {
      const query = {
        processTypeId: data.id
      }
      const queryUrl = '/base/process'
      initData(queryUrl, query).then(res => {
        if (res.success) {
          this.processList = res.data.content
        }
      })
    },

    // 无懒加载工艺类型树
    getProcessTypeTree() {
      queryProcessTypeTree().then(res => {
        if (res.success) {
          this.processTypeData = res.data.content
        }
      })
    },

    // 根据工作组类型获取工艺类型
    getTypeByGroup(params) {
      queryProcessTypeByGroup(params).then(res => {
        if (res.success) {
          this.processTypeData = res.data.content
        }
      })
    },

    // 获取所有部件工艺类型
    getPartType() {
      queryPartProcessType().then(res => {
        if (res.success) {
          this.processTypeData = res.data.content
        }
      })
    },

    cloesMotal() {
      this.processVisable = false
    },

    // 打开工艺选择弹窗
    openProcessDialog() {
      this.machProcessList.length > 0 ? this.selectedProcessList = [...this.machProcessList] : ''
      this.processVisable = true
    }
  }
}
</script>

<style lang="scss" scoped>
.up_content{
  width: 100%;
  height: 300px;
  &::after{
    content: "";
        display: block;
        height: 0;
        clear:both;
        visibility: hidden;
  }
    .proces_type_tree{
      float: left;
      width: 60%;
      border: 1px solid #bbd4eb;
      border-right: none;
  }
    .proces{
      float: right;
       border: 1px solid #bbd4eb;
      width:40%;
      .note{
        padding: 15px;
        text-align: center;
        color: #888;
      }
      .process_item{
        position: relative;
        transition: all .3s;
        color: #46a6ff;
        font-size: 12px;
        height: 30px;
        line-height: 30px;
        text-align: center;
        cursor: pointer;
        i{
          position: absolute;
          right: 9px;
          top: 9px;
          color: rgb(55, 142, 241);
        }
        &:hover{
          background: #55bae130!important;
          color: #3f6589;
        }
        &:nth-child(odd){
          background-color: #c6d8f162;
          color: #3f6589;
        }
      }
    }
  .item{
    height: 100%;
  }
}

.proces_list{
  height: 200px;
  .list_note{
    color: #888;
    font-size: 12px;
    padding: 10px 0;
  }
}
</style>
